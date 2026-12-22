// ===================== board-first phone play =====================
// On a phone (html.ph) the island is the screen: one status line (8 words or fewer), one big button, your pawns, and
// everything else is shown ON the island: glowing places, job chips with pawn dots, floating scores, dice, a ghost finger.
// The old dock (story card, planning wizard, journal) stays in the page but hidden; its text lives in the Details drawer.
// Rules, AI and story player are untouched: this only presents them differently. Online play keeps the older phone layout.
const BF={on:false,msg:null,msgT:0,fxId:null,ghostDone:false,pops:0};
try{BF.ghostDone=localStorage.getItem('swi_ghost')==='1'}catch(e){}
(function(){
const q=s=>document.querySelector(s),R=document.documentElement;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const w8=s=>{s=String(s==null?'':s).replace(/\s+/g,' ').trim();const w=s.split(' ');return w.length<=8?s:w.slice(0,8).join(' ')+'…'};
// a sentence shortened to a clause of 8 words or fewer
const brief=t=>{let s=String(t==null?'':t).replace(/\s+/g,' ').trim();if(s.split(' ').length>8){const c=s.split(/[:;(—.]/)[0].trim();if(c&&c.split(' ').length>=2)s=c}return w8(s)};
const netOn=()=>typeof NET!=='undefined'&&NET.on;
const pcol=pid=>{const m=/^c(\d+)_/.exec(pid||'');return m?PCOL[(+m[1])%6]:pid==='fri'?'#f3f3f3':pid==='dog'?'#9b6bd6':'#8d8d8d'};
// a choice as a short main line plus one small plain line: "Cutlass (+3, you take 1 wound)" -> Cutlass / +3. You take 1 wound.
// (owner 8 Nov: no brackets, at most 12 words a line)
const cap1=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const w12=s=>{const w=String(s).split(' ');return w.length<=12?s:w.slice(0,12).join(' ')+'…'};
function bareSub(t){let m;t=t.toLowerCase();if(/^lose an item$/.test(t))return 'Give up one item.';if(m=/^everyone (\d+) wounds?$/.exec(t))return 'Every castaway takes '+m[1]+' wound'+(m[1]>1?'s':'')+'.';
  if(m=/^(.+?) ([+-])(\d+)$/.exec(t))return m[2]==='-'?'Your '+m[1]+' loses '+m[3]+'.':'Your '+m[1]+' gains '+m[3]+'.';return ''}
function optHtml(l,d){l=String(l==null?'':l).replace(/\s+/g,' ').trim();let main=l,sub='';const m=/^(.*?)\s*\(([^()]*)\)(.*)$/.exec(l);
  if(m){main=(m[1]+m[3]).replace(/\s+:/,':').trim();sub=m[2]}
  const c=/^([^:]{2,40}):\s+(.+)$/.exec(main);if(c&&!sub){main=c[1];sub=c[2]}else if(c&&sub){main=c[1];sub=c[2]+'. '+sub}
  sub=sub.split(/;\s*|,\s+(?=[a-z])|\.\s+/).map(x=>cap1(x.trim())).filter(Boolean).join('. ');if(sub&&!/[.!?]$/.test(sub))sub+='.';
  if(/^\d+\.?$/.test(sub)){const n=parseInt(sub,10);sub=n?'Costs '+n+' now.':'Costs nothing now.'}
  if(d)sub=d;else if(!sub)sub=bareSub(main);
  return `<b class="ol">${E(w12(main))}</b>${sub?`<small class="os">${E(d?sub:w12(sub))}</small>`:''}`}
const FINGER='<u class="rg"></u><span class="fg"></span>';
// ---------- one-time DOM: tray, overlay, zoom buttons, ghost finger ----------
function init(){if(BF.ready)return;BF.ready=true;const app=q('.gx-app'),board=q('.gx-board'),view=q('.gx-board .view');if(!app||!board)return;
  const tray=document.createElement('div');tray.id='bf';tray.setAttribute('role','region');tray.setAttribute('aria-label','Your move');app.appendChild(tray);
  const ov=document.createElement('div');ov.id='bfov';ov.innerHTML='<div id="bfglow"></div><div id="bfchips"></div>';(view||board).appendChild(ov);
  const rs=document.createElement('div');rs.id='bfres';rs.setAttribute('role','group');rs.setAttribute('aria-label','Shared supplies');board.appendChild(rs);const pp=q('#ppop');if(pp)board.appendChild(pp);
  const pv=q('#phview');const bz=document.createElement('div');bz.id='bfzoom';board.appendChild(bz);if(pv)for(const b of [...pv.querySelectorAll('[data-ph=in],[data-ph=out],[data-ph=camp]')])bz.appendChild(b);
  if(pv&&!pv.querySelector('.bf-i')){const i=document.createElement('button');i.className='gx-ibtn bf-i';i.dataset.bf='info';i.setAttribute('aria-label','Details');i.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/></svg>';pv.appendChild(i)}
  const gh=document.createElement('div');gh.id='bfgh';gh.hidden=true;gh.setAttribute('aria-hidden','true');gh.innerHTML='<div class="f">'+FINGER+'</div>';document.body.appendChild(gh);
  const cw=document.createElement('div');cw.id='bfcampw';cw.innerHTML='<div id="bfcamp" role="group" aria-label="Places in the camp"></div><button id="bfmore" type="button"></button>';board.appendChild(cw);q('#bfcamp').addEventListener('scroll',BF.more,{passive:true});
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bf]');if(b&&b.dataset.bf==='info'){BF.info();e.stopPropagation()}},true);
  // the tap that places a pawn also ends as a click on the piece that just landed there: that click must not take it back
  document.addEventListener('click',e=>{if(Date.now()-BF.chipT<120&&e.target.closest&&e.target.closest('#bfchips .spot')){e.stopPropagation();e.preventDefault()}},true);
  // the labels loop moves the chips and the finger with the camera
  if(typeof placeLabels==='function'){const pl0=placeLabels;placeLabels=function(){pl0.apply(this,arguments);if(BF.on)BF.place()}}
  // short messages go to the status line, never into the hidden dock
  if(typeof toast==='function'){const t0=toast;toast=function(t,ms,keep){if(BF.on){const s=/^ Every pawn/.test(t||'')?'Plan ready. Check it, then start.':brief(t);BF.say(s,ms)}else t0.apply(this,arguments)}}}
// ---------- geometry ----------
function tilePt(id){const ov=q('#bfov');if(!ov)return null;const r0=ov.getBoundingClientRect();
  if(typeof V3!=='undefined'&&V3.on&&V3.cam&&V3.r&&typeof MAP!=='undefined'&&MAP[id]){const p=hexPos(MAP[id].q,MAP[id].r);const v=new THREE.Vector3(p.x,HEXH,p.z);V3.cam.updateMatrixWorld();v.project(V3.cam);
    if(v.z<1){const c=V3.r.domElement.getBoundingClientRect();return {x:c.left+(v.x+1)/2*c.width-r0.left,y:c.top+(1-v.y)/2*c.height-r0.top,ox:r0.left,oy:r0.top,w:r0.width,h:r0.height}}}
  const g=q(`#map2d [data-tile="${id}"]`);if(g){const b=g.getBoundingClientRect();return {x:b.left+b.width/2-r0.left,y:b.top+b.height/2-r0.top,ox:r0.left,oy:r0.top,w:r0.width,h:r0.height}}return null}
BF.tilePt=tilePt;
// ---------- legal places for the pawn in hand ----------
function legalRows(id,cur){if(!cur)return [];let rows=[];try{rows=PHO.tileRows(id)}catch(e){}rows=rows.filter(r=>!r.why&&!placeWhy(cur.id,r.type,r.tgt,r.alt)&&(findAct(r.type,r.tgt)||canPay(r,cur)));
  // a helper pawn (not a castaway, not Friday) can only join a job a castaway or Friday already leads
  try{const pi=pawnInfo(cur.id);if(pi&&pi.c==null&&!pi.f)rows=rows.filter(r=>{const a=findActAny(r.type,r.tgt,r.alt);return !!a&&a.pw.some(q=>{const o=pawnInfo(q);return o&&(o.c!=null||o.f)})})}catch(e){}return rows}
function canPay(r,cur){try{const a={type:r.type,tgt:r.tgt,alt:r.alt||0,pw:[cur.id]};if(afford(a))return true;if(r.type==='build'&&['shelter','roof','pal'].includes(r.tgt.k)){for(const pay of ['fur','wood']){a.pay=pay;if(afford(a))return true}}return false}catch(e){return true}}
// ---------- places: every job is a place with one ring per pawn; the ring says what that pawn makes of the job ----------
const jkey=r=>encodeURIComponent(JSON.stringify({type:r.type,tgt:r.tgt,alt:r.alt||0}));
const jact=(r,pw)=>({type:r.type,tgt:r.tgt,alt:r.alt||0,pw:pw||[]});
// the island tile of a job, or null when the job is done in the camp
function jobPos(r){let p=null;try{p=pawnSpot(r)}catch(e){}return p!=null&&p!==G.camp.pos&&MAP[p]?p:null}
function allJobs(){const o=[];for(const k of ['threat','build','camp','hunt','special','gather','explore'])try{o.push(...catRows(k))}catch(e){}return o}
const actsOn=r=>{const k=JSON.stringify(r.tgt);return G.plan.acts.filter(a=>a.pw.length&&a.type===r.type&&JSON.stringify(a.tgt)===k&&(r.type!=='threat'||(a.alt||0)===(r.alt||0)))};
const jobState=a=>{const n=actNeed(a),k=a.pw.length;return k<n.need?'short':n.roll&&k<n.max?'dice':'sure'};
const oddsOf=a=>{const d=dtype(a);return d&&DICE[d+'-wound']?diceOdds(d):null};
// why the pawn in hand cannot take this job, in a few words (null = it can)
function jobWhy(r,cur){if(r.why)return cap1(r.why);if(!cur)return 'Every pawn has a job. Tap one back.';const w=placeWhy(cur.id,r.type,r.tgt,r.alt);if(w)return /not enough free pawns/.test(w)?'Too few free pawns for this':cap1(w);
  if(findAct(r.type,r.tgt)||canPay(r,cur))return null;const c=actCost(jact(r,[cur.id])),m=committed();for(const k of ['wood','fur','food']){const have=(k==='food'?food():G.res[k])-m[k];if(c[k]>have)return `Costs ${c[k]} ${k}, you have ${Math.max(0,have)} left`}return 'You cannot pay for that'}
// short (island on a phone): the pawns there and only the next ring, so two jobs fit on one tile
function ringsHtml(r,acts,short){const pin=(a,i)=>{const o=oddsOf(a);return `<button class="pin" data-rm="${a.pw[i]}" aria-label="Take back ${E(pawnLabel(pawnInfo(a.pw[i])||{}))}">${pawnDisc(a.pw[i])}${i===a.pw.length-1&&jobState(a)==='dice'?`<em class="tag dice">${o?o.s:80}%</em>`:''}</button>`};
  const free=a=>{const n=actNeed(a),o=n.roll?oddsOf(a):null,k=a.pw.length;let h='';for(let i=k;i<(short?Math.min(n.max,k+1):n.max);i++)h+=i<n.need-1?`<i class="ring">${short?'×'+(n.need-i):''}</i>`:n.roll&&i===n.need-1?`<i class="ring odds">${o?o.s:80}%</i>`:`<i class="ring ok">${DTICK}</i>`;return h};
  const open=acts.find(a=>a.pw.length<actNeed(a).max)||(!acts.length||['rest','camp','hunt'].includes(r.type)&&!r.why?jact(r):null);
  return {pins:acts.map(a=>a.pw.map((_,i)=>pin(a,i)).join('')).join(''),free:open?free(open):''}}
// a place: an empty one is one big button; on a started one the ring still free is the button and its pawns are taken back one by one
function spotHtml(r,acts,why,cls,label,top,short){const g=ringsHtml(r,acts,short);
  if(!acts.length)return `<div class="spot ${cls}">${hitBtn(r,why,label,top+`<span class="rings">${g.free}</span>`)}</div>`;
  return `<div class="spot ${cls}">${top}<span class="rings">${g.pins}${g.free&&!why?hitBtn(r,why,label,g.free):g.free}</span>${stateTag(acts)}</div>`}
// what the pawns already there make of it
function stateTag(acts){const a=acts.find(x=>jobState(x)==='short');return a?`<em class="tag short">+${actNeed(a).need-a.pw.length}</em>`:''}
const DTICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l5 5 9-11" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const isRecJob=r=>{const c=curPawn(),m=c&&recPlan().map[c.id];return !!m&&m.type===r.type&&JSON.stringify(m.tgt)===JSON.stringify(r.tgt)&&(m.alt||0)===(r.alt||0)};
const jobName=r=>clean(r.title).replace(/ \+1$/,'').replace(/^Arrange the camp$/,'Tidy camp').replace(/^Hunt a beast$/,'Hunt');
function spotCls(r,acts,why){return `${why&&!acts.length?'no':''} ${acts.length?'has':''} ${!why&&isRecJob(r)?'adv':''} ${acts.some(a=>jobState(a)==='short')?'warn':''}`}
// what the next pawn on this place makes of it, for screen readers
const nextOdds=r=>{const a=actsOn(r).find(x=>x.pw.length<actNeed(x).max)||jact(r),n=actNeed(a),k=a.pw.length+1,o=oddsOf(a);return k<n.need?`needs ${n.need-k+1} pawns`:n.roll&&k<n.max?`${o?o.s:80}% with this pawn`:'sure with this pawn'};
const hitBtn=(r,why,label,inner)=>`<button class="hit" data-place="${jkey(r)}" ${why?`aria-disabled="true" data-why="${E(why)}"`:''} aria-label="${E(label)}${why?': '+E(why):', '+nextOdds(r)}">${inner}</button>`;
// on the island: explore, gather and every job that belongs to a tile
function tileSpots(){const cur=curPawn(),o={};for(const r of allJobs()){const pos=jobPos(r);if(pos==null)continue;const acts=actsOn(r),why=jobWhy(r,cur);if(why&&!acts.length)continue;
    const ic=r.type==='gather'?RX(/wood/i.test(r.title)?'wood':'food'):AI(r.type==='special'?'build':r.type);
    (o[pos]=o[pos]||[]).push(spotHtml(r,acts,why,`isl ${r.type} ${spotCls(r,acts,why)}`,clean(r.title),`<s>${ic}</s>`,!PHO.land))}
  return o}
// in the camp: the wooden row beside the island. Locked goal places stay in sight with their reason
function campPlaces(){if(!G||!planOpen()||allAI())return '';const cur=curPawn();const goal=G.scen==='marooned'?['fire']:Object.keys(SCENARIOS[G.scen].invs||{}).slice(0,2);const out=[];
  for(const r of allJobs()){if(jobPos(r)!=null)continue;const acts=actsOn(r);const k=r.type==='build'&&r.tgt?r.tgt.k:null,lock=!!r.why&&!acts.length;if(lock&&!goal.includes(k)&&r.type!=='threat')continue;const why=jobWhy(r,cur);
    const c=actCost(acts[0]||jact(r)),cost=Object.entries(c).filter(([,v])=>v).map(([x,v])=>TK(x,v)).join('');
    const art=k&&INVENTIONS[k]?artImg('inv',k,'pa'):k&&['shelter','roof','pal','weapon'].includes(k)?`<img class="pa" src="media/icon-res-${k==='pal'?'palisade':k}.webp" alt="">`:`<span class="pa">${AI(r.type==='special'||r.type==='tmap'?'explore':r.type)}</span>`;
    const w=r.type==='threat'?(r.tgt===0&&G.ev.threat[1]?0:1):goal.includes(k)?3:k==='shelter'||k==='roof'||k==='pal'?2:r.type==='camp'||r.type==='rest'?5:k==='weapon'?6:r.type==='hunt'?7:8;
    const top=`<b>${E(jobName(r))}</b><span class="mid">${art}<span class="cost">${cost}</span></span>`,cls=`plc ${r.type} ${lock?'lock':''} ${spotCls(r,acts,why)}`;
    out.push([w,lock?`<div class="spot ${cls}">${hitBtn(r,why,jobName(r),top+`<em class="tag lock">${E(r.why.replace(/ explored$/,''))}</em>`)}</div>`:spotHtml(r,acts,why,cls,jobName(r),top)])}
  if(G.scen==='marooned'&&G.sc.pile<15){const why=pileWhy(1),n=why?0:Math.min(SCEN.marooned.pileRoom(),G.res.wood-committed().wood);
    out.push([4,`<div class="spot plc sigp ${why?'no':''}"><button class="hit" ${why?`aria-disabled="true" data-why="${E(cap1(why))}" data-place=""`:'data-a="pilemax"'} aria-label="Signal pile, ${G.sc.pile} of 15 wood"><b>Signal pile</b><span class="mid"><span class="pa">${RX('wood')}</span><span class="cost"><b>${G.sc.pile}/15</b></span></span><em class="tag ${why?'lock':'go'}">${why?'not now':`add ${n} wood`}</em></button></div>`])}
  return out.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')}
BF.legal=cur=>MAP.map(m=>m.id).filter(id=>legalRows(id,cur).length);
BF.jobs=()=>allJobs().filter(r=>{const c=curPawn();return c&&!jobWhy(r,c)});
BF.recEl=()=>{const e=document.querySelector('.spot.adv .hit');return e&&e.getBoundingClientRect().width?e:null};
// ---------- tonight: what the island will take unless a pawn stops it ----------
// each risk: k, short name, effect, state (bad / dice / ok), one sentence, and the job that answers it
function risks(){const o=[],A=G.plan.acts,com=committed(),st=f=>{const l=A.filter(f).map(jobState);return l.includes('sure')?'ok':l.includes('dice')?'dice':'bad'};
  const th=G.ev.threat||[];[0,1].forEach(i=>{const c=th[i]&&CARD[th[i]];if(!c||!c.th)return;const now=i===0&&th[1],s=st(a=>a.type==='threat'&&a.tgt===i);
    o.push({k:'threat'+i,n:c.th.n,e:s==='ok'?'handled':now?'strikes at dawn':'can wait a day',s:s==='bad'&&!now?'wait':s,t:`${now?'At dawn':'Later'}: ${opsText(c.te)||'nothing.'}`,job:r=>r.type==='threat'&&r.tgt===i})});
  if(!hasShelter()){const s=st(a=>a.type==='build'&&a.tgt.k==='shelter');o.push({k:'shelter',n:'No shelter',e:s==='ok'?'handled':s==='dice'?`${diceOdds('build').s}% built`:TK('life','−1')+' each',s,t:'Without a shelter everyone loses 1 life.',job:r=>r.type==='build'&&r.tgt.k==='shelter'})}
  {const need=eatersNeed(),have=food()-com.food;let sure=0,dice=0;for(const a of A){if(a.type!=='gather')continue;const x=srcs(a.tgt.pos).find(q=>q.i===a.tgt.i);if(!x||x.s==='wood')continue;const j=jobState(a),y=gatherYield(a.tgt.pos,a.tgt.i);if(j==='sure')sure+=y;else if(j==='dice')dice+=y}
    if(have<need){const s=have+sure>=need?'ok':have+sure+dice>=need?'dice':'bad';o.push({k:'food',n:`Food ${have} of ${need}`,e:s==='ok'?'handled':s==='dice'?'on dice':TK('life','−2')+' if hungry',s,t:'Whoever does not eat loses 2 life.',job:r=>r.type==='gather'&&!/wood/i.test(r.title)})}}
  {const d=wxTab()[G.round]||[],n=d.filter(x=>x!=='animals').length,ev=(G.wx.rain||0)+(G.wx.snow||0),lo=n+ev,hi=2*n+ev;
    if(hi){const rs=st(a=>a.type==='build'&&a.tgt.k==='roof'),roof=G.camp.roof+(rs==='ok'?1:0),l=Math.max(0,hi-roof);o.push({k:'wx',n:lo===hi?`${hi} cloud${hi>1?'s':''}`:`${lo} to ${hi} clouds`,e:l?`up to ${TK('food','−'+l)}${TK('wood','−'+l)}`:'roof holds',s:l?(rs==='dice'?'dice':'bad'):'ok',t:`Roof stops ${roof}. Each other cloud ruins supplies.`,job:r=>r.type==='build'&&(r.tgt.k==='roof'||r.tgt.k==='shelter')})}
    if(d.includes('animals')||G.wx.animals)o.push({k:'ani',n:'Wild animals',e:'animal die',s:'wait',t:'Tonight the animal die is rolled.',job:r=>r.type==='build'&&(r.tgt.k==='pal'||r.tgt.k==='weapon')});
    if(G.wx.storm)o.push({k:'storm',n:'Storm',e:'hits the wall',s:'bad',t:'A storm tears at the palisade tonight.',job:r=>r.type==='build'&&r.tgt.k==='pal'})}
  {const l=A.filter(a=>jobState(a)==='dice'&&oddsOf(a));if(l.length)o.push({k:'dice',n:`${l.length} on dice`,e:(w=>l.length===1?`${Math.round(w/6*100)}% get hurt`:`about ${Math.max(1,Math.round(w/6))} hurt`)(l.reduce((x,a)=>x+oddsOf(a).w,0)),s:'dice',t:'A second pawn on a job removes its dice.',job:r=>actsOn(r).some(a=>jobState(a)==='dice')})}
  const rank={bad:0,dice:1,wait:2,ok:3};return o.sort((a,b)=>rank[a.s]-rank[b.s])}
function tonightHtml(){let l=[];try{l=risks()}catch(e){console.error(e)}
  return `<div class="tonight" role="group" aria-label="What tonight brings"><button class="rk goal" data-rk="goal"><b>By day ${G.rounds}</b><span>${E(goalShort())}</span></button>${l.map(x=>`<button class="rk ${x.s}" data-rk="${x.k}"><b>${E(x.n)}</b><span>${x.e}</span></button>`).join('')||'<span class="rk ok"><b>Tonight</b><span>nothing threatens you</span></span>'}</div>`}
// bring a place into sight and make it blink once
BF.look=function(fit){const r=allJobs().find(x=>fit(x)&&document.querySelector(`.spot .hit[data-place="${jkey(x)}"]`));const e=r&&document.querySelector(`.spot .hit[data-place="${jkey(r)}"]`);if(!e)return false;const s=e.parentNode;if(s.scrollIntoView&&s.classList.contains('plc'))s.scrollIntoView({block:'nearest',inline:'nearest',behavior:calm()?'auto':'smooth'});s.classList.add('look');setTimeout(()=>s.classList.remove('look'),1800);return true};
document.addEventListener('click',e=>{const c=e.target.closest;if(!BF.on||!c)return;const k=e.target.closest('[data-rk]');
  if(k){e.stopPropagation();sfx('click');if(k.dataset.rk==='goal'){BF.info();return}const x=risks().find(y=>y.k===k.dataset.rk);if(x){BF.say(x.t);BF.look(x.job)}return}
  const sp=e.target.closest('.spot.has');if(sp&&!e.target.closest('button')){e.stopPropagation();const f=sp.querySelector('.hit');if(f)f.click();else BF.say('Tap a pawn to take it back');return}
  if(e.target.closest('#bfmore')){const c=q('#bfcamp'),end=c.scrollLeft+c.clientWidth>=c.scrollWidth-4;sfx('click');c.scrollTo({left:end?0:c.scrollLeft+c.clientWidth+5,behavior:calm()?'auto':'smooth'});return}
  const h=e.target.closest('.spot .hit');if(h&&h.getAttribute('aria-disabled')==='true'){e.stopPropagation();BF.say(h.dataset.why)}},true);
// what the piece just put down will do, before the day starts
if(typeof doPlace==='function'){const d0=doPlace;doPlace=function(type,tgt,alt){const n=G.plan.acts.reduce((x,a)=>x+a.pw.length,0);d0(type,tgt,alt);if(!BF.on||G.plan.acts.reduce((x,a)=>x+a.pw.length,0)===n)return;
  const a=G.plan.acts.filter(x=>x.type===type&&JSON.stringify(x.tgt)===JSON.stringify(tgt)).pop();if(!a)return;const s=jobState(a),m=actNeed(a),o=oddsOf(a);
  BF.say(s==='short'?`Needs ${m.need-a.pw.length} more pawn${m.need-a.pw.length>1?'s':''} to start`:s==='dice'?`${o?o.s:80}% works, ${Math.round((o?o.w:1)/6*100)}% hurts${o&&o.q>=5?', adventure likely':''}`:'Sure to work, no dice')}}
// a choice that is a place on the island (where the fog goes): the places glow and you tap one
function posQ(){if(!G||!G.q||!humanQ())return null;const o=G.q.opts;if(!o||!o.length||!o.every(x=>x.pos!=null&&MAP[x.pos]))return null;const i=storyIdx();if(i<0||i<UI.beats.length-1)return null;return o}
BF.posQ=posQ;
// ---------- the status line ----------
function capFor(i){const b=UI.beats[i];if(!b)return '';const d=b.data||{};const S=SCENARIOS[G.scen];const F=typeof FLAVOR!=='undefined'?FLAVOR:{};const fs=((F.scen)||{})[G.scen]||{};const nm=c=>c&&c.nm?c.nm:'Friday';
  switch(b.kind){
  case 'intro':return d.page===0?`Chapter ${SCEN_ORDER.indexOf(G.scen)+1}: ${S.n}`:d.page===d.of-1?'Survive until rescue comes':(fs.title||S.n);
  case 'dawn':return `Day ${d.round} of ${G.rounds} begins`;
  case 'event':{const c=CARD[d.card];return d.late?`It returns: ${c.ev.n}`:`Event: ${c.n}`}
  case 'threat':{const c=CARD[d.card];return `Too late: ${c.th?c.th.n:c.n}`}
  case 'morning':{const m=(beatState(i)||G).morale;return `Morning: morale ${m>0?'+'+m:m}`}
  case 'prod':return 'The camp provides today';
  case 'go':return 'Everyone heads out to work';
  case 'act':{const c=d.actor>=0?P(d.actor):null;return `${nm(c)}: ${d.label}`}
  case 'finds':return 'The day’s haul reaches camp';
  case 'adventure':return `Adventure: ${CARD[d.card].n}`;
  case 'mystery':return `Mystery: ${CARD[d.card].n}`;
  case 'fight':return `${d.hunted?'Hunt':'Fight'}: ${String(d.name||'a beast')}`;
  case 'weather':{const w=(viewState()||G).lastWx;const r=w&&w.rain,s=w&&w.snow;return w&&w.storm?'Weather: a storm':r||s?`Weather: ${(r||0)+(s||0)} cloud${(r||0)+(s||0)>1?'s':''}`:'Weather: calm'}
  case 'night':return 'Night falls on the camp';
  case 'daysum':return `Day ${d.round} is over`;
  case 'over':{const w=G.over&&G.over.win;return w?'Rescued!':'Lost on the island'}
  default:return ''}}
function planCap(st){const cur=curPawn();const pb=planProblems();
  if(UI.confirm&&planOpen())return 'Check this first';
  if(cur){const n=pawnLabel(cur).split(' ')[0];if(!BF.jobs().length)return cur.c!=null?`No job for ${n} now`:pb.length?brief(pb[0]):'All set. Start the day!';return pb.length||cur.c!=null?`${n}: tap a place with a ring`:`${n}: tap a place, or start`}
  if(pb.length)return badActs().size?'Tap a pulsing pawn to fix it':brief(pb[0]);return 'All set. Start the day!'}
BF.status=function(){if(BF.msg&&Date.now()<BF.msg.until)return BF.msg.t;BF.msg=null;
  const st=PHO.st;if(st==='story'){const i=storyIdx();if(i<0)return '';const last=i>=UI.beats.length-1;if(last&&humanQ())return posQ()?'Tap a glowing space':'Choose one';return w8(capFor(i))}
  if(st==='plan'||st==='plan2')return w8(planCap(st));if(st==='over')return G.over&&G.over.win?'Rescued!':'Lost on the island';
  if(allAI())return UI.pause?'Paused':'The computer is playing';return 'The castaways are working'};
// owner 8 Nov: a message stays at least 4 s plus 1 s per 10 words, so it can be read before it goes
const readMs=(t,ms)=>Math.max(ms||0,4000+1000*Math.ceil(String(t||'').split(/\s+/).filter(Boolean).length/10));
BF.say=function(t,ms){t=w8(t);ms=readMs(t,ms);BF.msg={t,until:Date.now()+ms};BF.paint();clearTimeout(BF.msgT);BF.msgT=setTimeout(()=>{BF.msg=null;BF.paint()},ms+30)};
// whose turn it is: a small banner above the one instruction line (owner 7 Nov: "if I cannot understand it in a minute it is unplayable")
function turnBanner(){const st=PHO.st;if(st==='plan'||st==='plan2')return ['you','Your turn'];if(st==='over')return ['end','Game over'];
  if(st==='story'){const i=storyIdx();if(i<0)return ['isl',''];const last=i>=UI.beats.length-1;if(last&&humanQ())return ['you','Your choice'];const k=UI.beats[i].kind;
    if(['go','act','finds','adventure','mystery','fight'].includes(k))return ['you','Your castaways'];
    if(['event','threat','morning','weather','night','daysum'].includes(k))return ['isl',k==='daysum'?'Evening':'The island’s turn'];
    return ['isl','A new day']}
  return ['isl','The island’s turn']}
function resStrip(){let o=null;try{withView(()=>{o={f:food(),need:eatersNeed(),w:G.res.wood,low:(()=>{let m=99;for(const c of G.chars){if(c.npc&&G.scen!=='stranded'||c.dead)continue;m=Math.min(m,CHARS[c.k].die-c.w)}return m===99?0:m})(),sh:hasShelter(),mo:G.morale,d:G.round,r:G.rounds}})}catch(e){}if(!o)return '';
  // food turns red only while the player can still do something about tonight
  const st=PHO.st,short=o.need-o.f,warn=short>0&&/^plan/.test(st);
  const c=(bad,k,n,sm,lab,t)=>`<span class="${bad?'bad':''}" data-k="${k}" title="${t}" aria-label="${t}">${RX(k)}<b>${n}</b><small>${sm}</small><em>${lab}</em></span>`;
  return c(false,'day',o.d,'/'+o.r,'Day',`Day ${o.d} of ${o.r}`)
   +c(warn,'food',o.f,'/'+o.need,warn?'Short '+short:'Food',`Food ${o.f}, the camp eats ${o.need} a night`)
   +c(false,'wood',o.w,'','Wood',`Wood ${o.w}`)
   +c(o.low<=3,'life',o.low,'','Lowest life',`Life of the weakest castaway: ${o.low}`)
   +c(!o.sh,'shelter',o.sh?'Yes':'No','','Shelter',o.sh?'Shelter built':'No shelter: everyone is hurt each night')}
BF.paint=function(){if(G&&R.dataset.scen!==G.scen)R.dataset.scen=G.scen;const rs=q('#bfres');if(rs&&G){const h=resStrip();if(rs.dataset.h!==h){rs.dataset.h=h;rs.innerHTML=h}}const lb=q('#phlabel');if(!lb||!BF.on)return;const s=BF.status();const bn=turnBanner();const key=bn[0]+'|'+bn[1]+'|'+s;if(lb.dataset.k===key)return;lb.dataset.k=key;{const ov=q('#bfov');if(ov){let h=ov.querySelector('#bfhint');if(!h){h=document.createElement('div');h.id='bfhint';ov.appendChild(h)}const on=/^(plan|plan2)$/.test(PHO.st)&&/tap a/i.test(s);h.textContent=on?s:'';h.hidden=!on}}
  lb.innerHTML=(bn[1]?`<small class="bfb ${bn[0]}">${E(bn[1])}</small>`:'')+`<span class="bft">${E(s)}</span>`};
// ---------- the tray: your pawns and one big button ----------
function badActs(){const o=new Set();try{const pb=planProblems();for(const a of G.plan.acts){const l=actLabel(a);if(pb.some(m=>m.indexOf(l)===0))o.add(a.id)}}catch(e){}return o}
function pawnDisc(pid){const p=pawnInfo(pid)||{id:pid};const k=p.c!=null&&P(p.c)?P(p.c).k:p.f?'friday':null;
  return `<i class="pd ${p.f?'fri':k?'':'dog'}" data-pid="${pid}" style="--pc:${pcol(pid)}">${k?`<img src="media/camp-${k}.webp" alt="" onerror="this.remove()">`:pawnIcon(p)}${/_1$/.test(pid)?'<sub>2</sub>':''}</i>`}
BF.disc=pawnDisc;
// life left, on the first pawn of each castaway
const lifeTag=p=>{const n=p.c!=null&&P(p.c)?CHARS[P(p.c).k].die-P(p.c).w:p.f&&G.fri?FRIDAY.die-G.fri.w:null;return n==null?'':`<span class="lf ${n<=3?'low':''}" aria-label="${n} life left">♥${n}</span>`};
function tokHtml(p,cur,bad){const a=G.plan.acts.find(x=>x.pw.includes(p.id));const nm=pawnLabel(p);
  return `<span class="bfpc">`+`<button class="bfpw ${p.f?'fri':p.c==null?'dog':''} ${cur&&cur.id===p.id?'on':''} ${a?'set':''} ${a&&bad&&bad.has(a.id)?'bad':''}" style="--pc:${pcol(p.id)}" data-pawn="${p.id}" title="${E(pawnNice(p))}" aria-label="${E(pawnNice(p))}${a?': '+E(actLabel(a))+' (tap to change)':', no job yet'}"">${(()=>{const k=p.c!=null&&P(p.c)?P(p.c).k:p.f?'friday':null;return k?`<img class="bfpic" src="media/camp-${k}.webp" alt="" onerror="this.remove()">`:''})()}<b class="ico">${pawnIcon(p)}</b>${p.id.endsWith('_1')?'<sub>2</sub>':lifeTag(p)}</button><em class="bfpn">${E(nm)}${a?`<br><i>${E((TNAME[a.type]||a.type).replace('Arrange the camp','Camp').replace('Face a threat','Threat'))}</i>`:''}</em></span>`}
function unplacedN(){const pl=placedIds();return allPawns().filter(p=>p.c!=null&&!pl.has(p.id)).length}
window.unplacedN=unplacedN;
// a log line with its amounts as tokens
const tokT=t=>E(clean(t)).replace(/([+\-−]?\d+) (dried food|dry food|food|wood|furs?|wounds?|life)\b/gi,(m,n,k)=>TK(/^dr/i.test(k)?'pfood':/food/i.test(k)?'food':/wood/i.test(k)?'wood':/fur/i.test(k)?'fur':'life',n)+' '+k);
const clean=t=>String(t||'').replace(/^[^A-Za-z0-9+\-−]+/,'').trim();
const resLines=i=>{const L=beatLines(i).filter(MEANINGFUL);return L.filter(l=>{const t=clean(l.t),m=/^[+\-−](\d+) (\w+)\.$/.exec(t);return !/ rolls for |^Weather: |^A book event|was never dealt with/.test(t)&&!(m&&L.some(x=>x!==l&&x.t.includes(m[1]+' '+m[2])))})};
function sceneArt(b){const d=b.data||{},k=b.kind;try{
  if(k==='act')return `<span class="bfsa act">${AI(d.type)}</span>`;
  if(k==='fight'&&d.beast){const a=artImg('beast',d.beast,'bfsa');if(a)return a}
  let s={morning:'horizon',prod:'log',finds:'log',night:'prowlers',dawn:'horizon',intro:'undertow',daysum:'horizon',fight:'prowlers',threat:'prowlers',mystery:'altar'}[k];
  if(k==='weather'){const w=(viewState()||G).lastWx||{};s=w.storm?'gale':w.snow?'winter':w.rain?'rain':'horizon'}
  else if(!s){const c=CARD[d.card]||{};s={book:'whisper',build:'log',explore:'shroud',gather:'hunger',wreck:'undertow'}[c.icon||c.deck||c.type]||(k==='adventure'?'shroud':'undertow')}
  return `<img class="bfsa" src="media/camp-${s}.webp" alt="">`}catch(e){return ''}}
// the card of the step on screen: what happened, who did it, the dice, the result in words
function sceneHtml(i){const b=UI.beats[i],d=b.data||{},k=b.kind,L=resLines(i);let title='',sub='',mid='',list=L.map(l=>[l.c,tokT(l.t.replace(/ \((ignored threat )?“[^”]*”\)/,''))]);
  const c=d.card!=null&&CARD[d.card];
  if(k==='act'){const fail=L.some(l=>/fails\./.test(l.t))||!!(d.dice&&!d.dice.s);title=fail?'It failed':'It worked';
    sub=`${E(withState(beatState(i)||G,()=>pawnGroup(d.pw||[])))}. ${d.dice?'Too few pawns to be sure: the dice decided.':'Enough pawns, no dice.'}`;}
  else if(k==='event'){title=E(d.late?c.ev.n:c.n);list=[['',`<b>Now:</b> ${opsText(c.ev)||'nothing happens.'}`]].concat(d.late||!c.th?[]:[['',`<b>To stop it:</b> ${E(c.th.n)}, ${c.th.pw==='1-2'?'1 or 2 pawns':c.th.pw+' pawn'+(c.th.pw===1?'':'s')}${reqText(c.th.req)?', needs '+E(reqText(c.th.req)):''}.`],['',`<b>If ignored for two days:</b> ${opsText(c.te)||'nothing.'}`]],list)}
  else if(k==='threat'){title=E(c.th?c.th.n:c.n);sub='Nobody dealt with this threat in time.'}
  else if(k==='adventure'||k==='mystery'){title=E(c.n);mid=`<div class="bfct">${cardText(c).replace(/\.\./g,'.')}</div>`}
  else if(k==='fight'){const B=d.beast&&BEAST[d.beast];title=E(cap1(String(d.name||'A beast')));sub=B?`Strength ${B.str} against your weapon ${(viewState()||G).weapon}. Each point short is a wound.`:''}
  else if(k==='weather'){const v=viewState()||G,w=v.lastWx||{},r=w.rain||0,s=w.snow||0,an=w.animal&&w.animal!=='blank';title=w.storm?'A storm hits':r||s?'Bad weather':'A calm evening';
    mid=(r||s||an||w.storm)&&!(w.out||[]).some(x=>/ die: /.test(x))?`<div class="dice3">${r?DIE('cloud',r+' rain'):''}${s?DIE('snow',s+' snow'):''}${an?DIE('paw','Hungry animals'):''}</div>`:'';if(r||s)sub=v.camp.roof?`Your roof stops ${v.camp.roof} cloud${v.camp.roof===1?'':'s'}.`:'No roof: each cloud ruins 1 food and 1 wood.'}
  else if(k==='daysum'){title=`Day ${d.round} is over`;const x=document.createElement('div');x.innerHTML=daySumHtml(i).body;list=[...x.querySelectorAll('.chg li')].map(l=>[l.className,tokT(l.textContent)])}
  else title={morning:'Morale this morning',prod:'The camp provides',finds:'Back at camp',night:'The camp eats and sleeps',go:'Everyone to work',dawn:`Day ${d.round} begins`,intro:E(SCENARIOS[G.scen].n),over:G.over&&G.over.win?'Rescued!':'Lost on the island'}[k]||'';
  if(k==='intro')sub=E(clean(d.page===d.of-1?SCENARIOS[G.scen].x:fillCrew(d.text,d.page)));
  if(k==='over')sub=E(G.over?G.over.why:'');
  const none=!list.length&&!sub&&!mid;
  return `<section class="bfscn ${k} ${d.dice?'rolled':''}"><header>${sceneArt(b)}<div><h3>${title}</h3>${sub?`<p>${sub}</p>`:''}</div></header>${mid}${list.length?`<ul>${list.slice(0,8).map(([cl,h])=>`<li class="${cl}">${h}</li>`).join('')}</ul>`:none?'<p>Nothing changed.</p>':''}</section>`}
// the coach speaks here, above the pawns, never over the board (tutor.js fills it)
const coachSlot=()=>{const h=typeof coachHtml==='function'?coachHtml():'';return h?`<div class="coachslot">${h}</div>`:''};
function goalShort(){const s=G.sc||{};if(G.cmp)return clean(PHO.goal());if(G.scen==='marooned')return `Fire${has('fire')?' ✓':''}, ${s.pile||0} of 15 wood`;return cap1(clean(PHO.goal()))}
function trayHtml(st){
  if(st==='story'){const i=storyIdx();if(i<0)return '';const b=UI.beats[i];const last=i>=UI.beats.length-1;const qq=last&&humanQ()?G.q:null;
    if(qq&&posQ())return '';if(qq){const n=qq.opts.length,sf=qSafe(qq),sw=qStarve();const ev=['event','threat','adventure','mystery','fight'].includes(b.kind)&&!qq.dice;
      return `<section class="bfscn ask"><h3>${E(clean(qq.title))}</h3>${qq.dice?DICE3(qq.dice):''}</section>${sw&&['act','adventure','weather'].includes(b.kind)?`<p class="qwarn">${E(sw)}</p>`:''}<div class="bf-opts n${n}">${qq.opts.map((o,j)=>`<button class="btn opt" data-ans="${j}">${optHtml(o.l,o.d)}${j===sf?'<small class="osafe">Safer pick</small>':''}</button>`).join('')}</div>${ev?sceneHtml(i):''}`}
    const nextL=b.kind==='daysum'&&!last?`Start day ${b.data.round+1} ▶`:last?(G.over?'See how it ended ▶':'Plan the day ▶'):'Continue ▶';
    return `${coachSlot()}${sceneHtml(i)}<div class="bf-main"><button class="gx-ibtn bf-s ${UI.auto?'on':''}" data-a="auto" aria-pressed="${!!UI.auto}" aria-label="Play by itself">Auto</button><button class="btn go" data-a="next">${nextL}</button>${i<UI.beats.length-2?'<button class="gx-ibtn bf-s" data-a="skip" aria-label="Skip ahead">Skip</button>':''}</div>`}
  if(st==='plan'||st==='plan2'){const cur=curPawn();const pb=planProblems();const un=unplacedN();
    if(UI.confirm&&planOpen())return `<section class="bfscn ask"><h3>${E(clean(UI.confirm))}</h3><p>Start the day anyway?</p></section><div class="bf-main"><button class="gx-ibtn bf-s" data-a="suggest" aria-label="Plan it for me" title="Plan it for me"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 16 8M14 6l4 4M19 3v3M17.5 4.500h3M7 4v2.500M5.8 5.200h2.4"/></svg><span class="bf-sl">Plan it</span></button><button class="btn ghost" data-a="goback">Go back</button><button class="btn go" data-a="go" data-force="1">Start anyway ▶</button></div>`;
    return `${coachSlot()||tonightHtml()}<div class="pawnrow bf-pw" aria-label="Your pawns">${(()=>{const bd=badActs();return wizPawns().map(p=>tokHtml(p,cur,bd)).join('')})()}</div><div class="bf-main"><button class="gx-ibtn bf-s" data-a="suggest" aria-label="Plan it for me" title="Plan it for me"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 16 8M14 6l4 4M19 3v3M17.5 4.500h3M7 4v2.500M5.8 5.200h2.4"/></svg><span class="bf-sl">Plan it</span></button><button class="btn go" data-a="go" title="${E(un?'Some castaways still have no job':pb.length?pb[0]:'Start the day')}">${un?`Place ${un} more pawn${un>1?'s':''} ▶`:'Start day ▶'}</button></div>`}
  if(allAI()&&!G.over)return `<div class="bf-main"><button class="gx-ibtn bf-s" data-a="pause" aria-label="Pause">${UI.pause?'▶':'⏸'}</button><button class="gx-ibtn bf-s" data-a="speed" aria-label="Speed">⏩</button></div>`;
  return ''}
// ---------- chips on the island: the plan, then the day's jobs ----------
function actPos(a){let p=null;try{p=pawnSpot(a)}catch(e){}return p!=null&&MAP[p]?p:G.camp.pos}
const DSURE='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#2c7a36"/><path d="M7 12.500l3.500 3.500 6.500-7.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function chipsFor(st){const out=[];
  if(st==='story'){const i=storyIdx();if(i<0)return out;const b=UI.beats[i];if(['intro','over'].includes(b.kind))return out;
    if(!['go','act','finds','adventure','mystery'].includes(b.kind)){const s=withView(()=>({pos:G.camp.pos,pw:allPawns().map(p=>p.id)}));if(s.pw.length)out.push({pos:s.pos,a:{id:'home',type:'rest',pw:s.pw},home:true,risk:'sure',badge:'',rm:null});return out}const s=beatState(i);if(!s||!s.plan)return out;
    for(const a of s.plan.acts){if(!a.pw.length)continue;const here=b.kind==='act'&&b.data.id===a.id;out.push({pos:(()=>{let p=null;try{p=pawnSpot(a)}catch(e){}return p!=null&&MAP[p]?p:s.camp.pos})(),a,risk:'sure',badge:a.done&&!here?DSURE:'',rm:null,cur:here,done:!!a.done&&!here})}return out}
  return out}
// how many camp places are still out of sight: on the button at the end of the row
BF.more=()=>{const c=q('#bfcamp'),b=q('#bfmore');if(!c||!b)return;const x=e=>e.offsetLeft-c.offsetLeft-c.scrollLeft;for(const e of c.children)e.classList.toggle('off',x(e)+4>c.clientWidth||x(e)+e.offsetWidth<4);const n=[...c.children].filter(e=>x(e)+10>c.clientWidth).length,t=n?`<b>+${n}</b>›`:c.scrollLeft>4?'‹':'';b.style.visibility=t?'':'hidden';if(b.dataset.t!==t){b.dataset.t=t;b.innerHTML=t;b.setAttribute('aria-label',n?`${n} more camp places`:'Back to the first camp places')}};
const pawnRects=()=>{const from={};for(const e of document.querySelectorAll('#bf .bfpw[data-pawn],#bfchips .pd[data-pid],.plc .pd[data-pid]')){const r=e.getBoundingClientRect();if(r.width)from[e.dataset.pid||e.dataset.pawn]=r}return from};
function renderChips(st){const host=q('#bfchips');if(!host)return;const plan=st==='plan'||st==='plan2';let h='';
  if(plan){const t=tileSpots();h=Object.keys(t).map(pos=>`<div class="bfg" data-t="${pos}">${t[pos].join('')}</div>`).join('')}
  else{const g={};for(const c of chipsFor(st))(g[c.pos]=g[c.pos]||[]).push(c);
    h=Object.keys(g).map(pos=>`<div class="bfg" data-t="${pos}">${g[pos].map(c=>{const discs=c.a.pw.map(pawnDisc).join('');const inner=c.home?discs:`${['explore','gather'].includes(c.a.type)?'':`<s>${AI(c.a.type)}</s>`}<span class="dots">${discs}</span>${c.badge?`<em>${c.badge}</em>`:''}`;
      return `<div class="bfa ${c.home?'home':''} ${c.cur?'cur':''} ${c.done?'done':''}" title="${c.home?'Your castaways at the camp':E(actLabel(c.a))}">${inner}</div>`}).join('')}</div>`).join('')}
  const camp=plan&&!UI.confirm?campPlaces():'';const row=PHO.land?null:q('#bfcamp');
  if(host.dataset.h===h&&(!row||row.dataset.h===camp))return;const from=BF._from||pawnRects();BF._from=null;
  if(host.dataset.h!==h){host.dataset.h=h;host.innerHTML=h;BF.chipT=Date.now()}
  if(row&&row.dataset.h!==camp){const x=row.scrollLeft;row.dataset.h=camp;row.innerHTML=camp;row.scrollLeft=x;BF.more()}
  BF.place();travel(from)}
// pieces walk from where they stood (tray, camp or another place) to where they stand now
const calm=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
function travel(from){if(calm())return;for(const e of document.querySelectorAll('#bfchips .pd[data-pid],.plc .pd[data-pid]')){const a=from[e.dataset.pid],z=e.getBoundingClientRect();if(!a||!z.width||!e.animate)continue;const dx=a.left+a.width/2-z.left-z.width/2,dy=a.top+a.height/2-z.top-z.height/2;if(Math.hypot(dx,dy)<6)continue;
    e.style.zIndex=9;e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx/2}px,${dy/2-26}px) scale(1.15)`,offset:.5},{transform:'none'}],{duration:700,easing:'ease-in-out'}).onfinish=()=>{e.style.zIndex=''}}}
BF.place=function(){const gl=q('#bfglow');if(gl)for(const g of gl.children){const p=tilePt(+g.dataset.t);if(!p){g.style.visibility='hidden';continue}g.style.visibility='';const tr=Math.round(p.x-26)+','+Math.round(p.y-19);if(g._tr!==tr){g._tr=tr;g.style.left=Math.round(p.x-26)+'px';g.style.top=Math.round(p.y-19)+'px'}}
  const host=q('#bfchips');if(!host)return;const L=[];
  for(const g of host.children){const p=tilePt(+g.dataset.t);if(!p){g.style.visibility='hidden';continue}g.style.visibility='';const w=g.offsetWidth,h=g.offsetHeight;
    let x=Math.max(2,Math.min(p.w-w-2,p.x-w/2)),y=Math.max(2,Math.min(p.h-h-2,g.querySelector('.spot')?p.y-h/2+4:g.children.length>1?p.y-h/2+10:p.y-14));L.push({g,x,y,w,h,H:p.h})}
  L.sort((a,b)=>a.y-b.y);const done=[];  // no two bubble groups may overlap: push the lower one down (or up when it hits the bottom)
  for(const r of L){for(let n=0;n<8;n++){const o=done.find(d=>r.x<d.x+d.w+4&&d.x<r.x+r.w+4&&r.y<d.y+d.h+4&&d.y<r.y+r.h+4);if(!o)break;r.y=o.y+o.h+4}r.y=Math.min(r.y,r.H-r.h-2);done.push(r)}
  for(const r of L){const tr=`translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px)`;if(r.g._tr!==tr){r.g._tr=tr;r.g.style.transform=tr}}
  const dc=q('#bfdice');if(dc){const p=tilePt(+dc.dataset.t);if(p){const w=dc.offsetWidth,h=dc.offsetHeight;dc.style.transform=`translate(${Math.round(Math.max(6,Math.min(p.w-w-6,p.x-w/2)))}px,${Math.round(p.y-h-34<4?Math.min(p.h-h-6,p.y+34):p.y-h-34)}px)`}}
  BF.ghostPlace()};
// ---------- floating scores, dice, results ----------
BF.pop=function(id,html,cls,delay,k){const ov=q('#bfov');if(!ov||!BF.on)return;const p=tilePt(id);if(!p)return;const el=document.createElement('div');el.className='bfpop '+(cls||'');el.style.setProperty('--d',(delay||0)+'ms');
  el.innerHTML=html;el.style.left='0px';el.style.top='0px';ov.appendChild(el);const w=el.offsetWidth,hh=el.offsetHeight/2+4;el.style.left=Math.round(Math.max(w/2+4,Math.min(p.w-w/2-4,p.x)))+'px';el.style.top=Math.round(Math.max(hh,Math.min(p.h-hh,p.y-(k||0)*(24+hh))))+'px';setTimeout(()=>el.remove(),2400+(delay||0))};
function deltas(A,B){const o=[];if(!A||!B)return o;
  for(const k of ['food','pfood','wood','fur']){const a=A.res[k],z=B.res[k];if(z!==a)o.push({t:TK(k,`${z>a?'+':''}${z-a}`),c:z>a?'good':'bad',fly:k,up:z>a})}
  B.chars.forEach((c,j)=>{const x=A.chars[j];if(!x||(c.npc&&G.scen!=='stranded'))return;const d=lifeOf(B,c)-lifeOf(A,x);if(d)o.push({t:pawnDisc('c'+c.i+'_0')+TK('life',`${d>0?'+':''}${d}`),c:d>0?'good':'bad'})});
  if(A.fri&&B.fri&&A.fri.w!==B.fri.w){const d=A.fri.w-B.fri.w;o.push({t:pawnDisc('fri')+TK('life',`${d>0?'+':''}${d}`),c:d>0?'good':'bad'})}
  if(A.morale!==B.morale)o.push({t:TK('morale',`${B.morale>A.morale?'+':''}${B.morale-A.morale}`),c:B.morale>A.morale?'good':'bad'});
  for(const [k,ic] of [['roof','roof'],['pal','palisade']])if(A.camp[k]!==B.camp[k])o.push({t:TK(ic,`${B.camp[k]>A.camp[k]?'+':''}${B.camp[k]-A.camp[k]}`),c:B.camp[k]>A.camp[k]?'good':'bad'});
  if(A.weapon!==B.weapon)o.push({t:TK('weapon',`${B.weapon>A.weapon?'+':''}${B.weapon-A.weapon}`),c:B.weapon>A.weapon?'good':'bad'});
  const sa=withState(A,()=>hasShelter()),sz=withState(B,()=>hasShelter());if(sa!==sz)o.push({t:TK('shelter',sz?'built':'lost'),c:sz?'good':'bad'});
  if(G.scen==='marooned'&&A.sc&&B.sc&&A.sc.pile!==B.sc.pile)o.push({t:TK('wood',`+${B.sc.pile-A.sc.pile} on the pile`),c:'good'});
  if(G.scen==='hexed'&&A.sc&&B.sc&&A.sc.crosses.length!==B.sc.crosses.length)o.push({t:'Cross raised',c:'good'});
  const ea=A.map.filter(m=>m.tile!=null).length,ez=B.map.filter(m=>m.tile!=null).length;if(ez>ea)o.push({t:'New land',c:'good'});
  return o}
BF.beatFx=function(i){const b=UI.beats[i];if(!b||!G)return;const d=b.data||{};let arr=[],pos=null;
  try{const B=beatState(i);pos=d.pos!=null?d.pos:(B&&B.camp?B.camp.pos:G.camp.pos);
    if(!['daysum','intro','plan','dawn','go'].includes(b.kind)&&i>0)arr=deltas(beatState(i-1),B);
    if(!arr.length)return;const t=d.dice&&!calm()?900:0;const bad=arr.every(x=>x.c==='bad');
    BF.pop(pos,arr.slice(0,4).map(x=>x.t).join(''),bad?'bad':'good',t,1);
    arr.filter(x=>x.fly).forEach((x,j)=>BF.fly(pos,x.fly,x.up,t+1300+j*150))}catch(e){console.error(e)}}
// ---------- gains fly to the resource row, losses fly away ----------
BF.fly=function(id,icon,up,delay){if(!BF.on||calm()||!q('#bfov'))return;const p=tilePt(id),chip=q(`#bfres [data-k="${icon==='pfood'?'food':icon}"]`);if(!p||!chip||!chip.getBoundingClientRect().width)return;const cr=chip.getBoundingClientRect();
  const sx=p.ox+p.x,sy=p.oy+p.y,cx=cr.left+cr.width/2,cy=cr.top+cr.height/2;const el=document.createElement('div');el.className='bffly';el.innerHTML=RX(icon);document.body.appendChild(el);
  const a=up?[[sx,sy,.6,0],[sx,sy-26,1.3,1],[cx,cy,.7,.9]]:[[cx,cy,.7,0],[sx,sy,1.3,1],[sx+(sx<innerWidth/2?-90:90),sy-60,.5,0]];
  try{const an=el.animate(a.map(([x,y,s,o],j)=>({transform:`translate(${x-14}px,${y-14}px) scale(${s})`,opacity:o,offset:j/(a.length-1)})),{duration:1100,delay:delay||0,fill:'both',easing:'ease-in-out'});an.onfinish=()=>el.remove()}catch(e){setTimeout(()=>el.remove(),1500+(delay||0))}};
// ---------- weather on the camp: rain drops, snow, a flash ----------
BF.rain=function(pos,r,s,storm){const ov=q('#bfov');if(!ov||!BF.on)return;const p=tilePt(pos);if(!p)return;const n=Math.min(18,(r||0)*5+(s||0)*5+(storm?8:0));if(!n)return;
  const w=document.createElement('div');w.className='bfrain'+(s&&!r?' snow':'');w.style.left=Math.round(p.x-60)+'px';w.style.top=Math.round(p.y-120)+'px';
  let h='';for(let i=0;i<n;i++)h+=`<i style="left:${(i*37)%120}px;animation-delay:${(i*83)%600}ms"></i>`;w.innerHTML=h;ov.appendChild(w);setTimeout(()=>w.remove(),2400)};
// ---------- the dice: thrown beside the job, they tumble, land and lie there until you go on ----------
BF.cardClear=function(){clearInterval(BF.diceI);BF.diceI=0;const e=q('#bfdice');if(e)e.remove()};
// faces: [the face that comes up, its word, every face this die has]
function throwDice(pos,faces){const ov=q('#bfov');if(!ov||!faces.length||!MAP[pos])return;const el=document.createElement('div');el.id='bfdice';el.dataset.t=pos;el.setAttribute('role','img');el.setAttribute('aria-label',faces.map(f=>f[1]).join(', '));
  const any=f=>f[2][Math.floor(Math.random()*f[2].length)];
  const draw=roll=>{el.innerHTML=faces.map((f,j)=>`<span class="dv" style="--j:${j}">${DFACE(roll?any(f):f[0])}<small>${roll?'&nbsp;':E(f[1])}</small></span>`).join('')};
  const rest=()=>{clearInterval(BF.diceI);BF.diceI=0;el.classList.remove('roll');draw(false)};
  ov.appendChild(el);if(calm()){draw(false);BF.place();return}
  draw(true);el.classList.add('roll');const t0=Date.now();BF.diceI=setInterval(()=>{if(Date.now()-t0>850)rest();else [...el.querySelectorAll('.dv svg')].forEach((v,j)=>{v.outerHTML=DFACE(any(faces[j]))})},100);BF.diceRest=rest;sfx('dice');BF.place()}
BF.card=function(i){const b=UI.beats[i];if(!BF.on||!b)return;const d=b.data||{};
  if(b.kind==='act'&&d.dice){const s=beatState(i)||G,a=s.plan&&s.plan.acts.find(x=>x.id===d.id);const p=a&&actPos(a);throwDice(p!=null?p:G.camp.pos,[[d.dice.s?'tick':'cross',d.dice.s?'Works':'Fails',['tick','cross']],[d.dice.w?'drop':'dot',d.dice.w?'Wound':'No wound',['drop','dot']],[d.dice.q?'ask':'dot',d.dice.q?'Adventure':'Nothing',['ask','dot']]]);return}
  if(b.kind!=='weather')return;const w=(viewState()||G).lastWx||{};
  throwDice(G.camp.pos,(w.out||[]).map(x=>/^(rain|winter|animals) die: (.*)$/.exec(x)).filter(Boolean).map(m=>[m[1]==='animals'?(m[2]==='blank'?'dot':'paw'):/snow/.test(m[2])?'snow':'cloud',m[2]==='blank'?'No animals':cap1(m[2]),m[1]==='animals'?['paw','dot']:['cloud','snow']]));
  if(!calm())BF.rain(G.camp.pos,w.rain,w.snow,w.storm)};
// ---------- every step waits for you: a tap anywhere on the island or the card goes on (Auto plays by itself) ----------
let tapAt=null;
BF.goOn=function(e){if(!BF.on||PHO.st!=='story'||!tapAt||Math.hypot(e.clientX-tapAt.x,e.clientY-tapAt.y)>10)return;const t=e.target;if(!t.closest||!t.closest('.gx-board,#bf .bfscn')||t.closest('button,a,summary,.gx-drawer'))return;
  if(posQ()||storyIdx()>=UI.beats.length-1&&humanQ())return;if(BF.diceI){BF.diceRest();return}e.stopPropagation();storyNext()};
document.addEventListener('pointerdown',e=>{tapAt={x:e.clientX,y:e.clientY}},true);document.addEventListener('click',e=>BF.goOn(e),true);
// ---------- ghost finger: shows the first move, and is gone once you have made it ----------
function ghostSpot(){if(BF.ghostDone||!BF.on||PHO.st!=='plan2'||G.round>1||G.plan.acts.length)return null;const e=BF.recEl();if(!e)return null;const b=e.getBoundingClientRect();return b.left<0||b.right>innerWidth?null:{x:b.left+b.width/2,y:b.top+b.height*.6,why:'place'}}
BF.ghostSpot=ghostSpot;
BF.ghostPlace=function(){const gh=q('#bfgh');if(!gh)return;let s=null;try{s=ghostSpot()}catch(e){}if(!s){gh.hidden=true;BF.ghostAt=null;return}gh.hidden=false;gh.style.left=Math.round(s.x-14)+'px';gh.style.top=Math.round(s.y-12)+'px';BF.ghostAt=s};
// ---------- details drawer: the story text and the day's needs live here ----------
BF.info=function(){const d=GX.drawer('detd','Details',null);fillInfo();GX.show('detd');return d};
function fillInfo(){const d=document.getElementById('detd');if(!d)return;const b=d.querySelector('.gx-drawer-body');let h='';
  try{const i=storyIdx();if(i>=0){const el=q('#story .scene');if(el){const c=el.cloneNode(true);c.querySelectorAll('.sctl,.opts,.phead,.gtip,.qk,.qmore').forEach(x=>x.remove());h=`<div class="detscene">${c.innerHTML}</div>`}}
    else if(planOpen()){h=`<div class="detscene">${wzNeeds()}</div>`}else h='<p class="muted">Nothing to show right now.</p>'}catch(e){h='<p class="muted">Nothing to show right now.</p>'}
  if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}}
// a tap on the land itself while planning: one job there = take it, else say what the land wants
BF.tile=function(id){if(BF.on&&PHO.st==='story'){const o=posQ();if(o){const j=o.findIndex(x=>x.pos===id);if(j>=0){sfx('click');answer(j);return true}BF.say('Tap a glowing space')}return true}if(!BF.on||!(PHO.st==='plan2'||PHO.st==='plan'))return false;const cur=curPawn();PHO.closePop(true);UI.tileSel=null;
  if(id===G.camp.pos){BF.say('Camp jobs are the wooden places');const r=document.querySelector(PHO.land?'.cpls':'#bfcampw');if(r){r.classList.add('look');setTimeout(()=>r.classList.remove('look'),1800)}return true}
  if(!cur){BF.say('Every pawn has a job. Tap one back.');return true}
  const rows=legalRows(id,cur).filter(r=>jobPos(r)===id),n=pawnLabel(cur).split(' ')[0];
  if(!rows.length){const t=tileAt(id);BF.say(!t&&G.map[id].tile==null?(MAP[id].adj.some(p=>tileAt(p))?`${n} can't explore there`:'Too far to explore yet'):`Nothing for ${n} to do there`);return true}
  if(rows.length>1){BF.say('Two jobs there: tap its rings');return true}
  UI.sel=cur.id;const r=rows[0];doPlace(r.type,r.tgt,r.alt);return true};
// ---------- the sync: called at the end of every PHO.sync ----------
BF.pre=function(){const on=!!(PHO.on&&G&&typeof UI!=='undefined'&&UI.modal!=='start'&&!netOn());if(on!==BF.on){BF.on=on;R.classList.toggle('bf',on)}
  if(on){init();if(planOpen()&&!allAI()&&pstep()!==2)setPStep(2)}};
BF.post=function(st){init();const tray=q('#bf');if(!tray)return;try{msgCheck()}catch(e){}
  if(!BF.on){UI.pick=null;return}
  if(BF._st!==st){BF._st=st;BF.msg=null}
  BF._from=pawnRects();
  // a question about a place glows on the island; jobs have their own rings
  UI.pick=st==='story'&&posQ()?posQ().map(x=>x.pos):null;
  { // the glow under each place the pawn in hand can work
    const gl=q('#bfglow');if(gl){const ids=UI.pick||[];const sig=ids.join(',');if(gl.dataset.s!==sig){gl.dataset.s=sig;gl.innerHTML=ids.map(i=>`<i class="bfgl" data-t="${i}"></i>`).join('');BF.place()}}}
  // the tray
  const h=trayHtml(st)+(PHO.land&&typeof matHtml==='function'?((st==='plan'||st==='plan2')&&!UI.confirm?`<section class="cpls" aria-label="Places in the camp">${campPlaces()}</section>`:'')+matHtml():'');if(tray.dataset.h!==h){tray.dataset.h=h;tray.innerHTML=h}
  tray.dataset.st=st;
  // the status line
  BF.paint();
  // the places while planning, the pieces while the day plays
  renderChips(st);
  // the first move is done
  if(st==='plan2'&&G.round===1&&G.plan.acts.length&&!BF.ghostDone){BF.ghostDone=true;try{localStorage.setItem('swi_ghost','1')}catch(e){}}
  if(G.round>1&&!BF.ghostDone){BF.ghostDone=true}
  // a new scene: the island shows what happened
  if(st==='story'){const i=storyIdx();if(i>=0){const b=UI.beats[i];const key=b.id+':'+JSON.stringify(b.data&&b.data.dice||0)+(i>=UI.beats.length-1&&humanQ()?G.q.title:'');if(BF.fxId!==key){BF.fxId=key;BF.cardClear();BF.beatFx(i);BF.card(i);}}}else{BF.fxId=null;BF.cardClear()}
  // the camp chip flashes when a number changes
  const chip=q('#phchip');if(chip){const v=chip.dataset.h;if(BF._chip!=null&&BF._chip!==v){chip.classList.remove('bump');void chip.offsetWidth;chip.classList.add('bump')}BF._chip=v}
  const bz=q('#bfzoom'),pv=q('#phview');if(bz&&pv)bz.hidden=pv.hidden;
  if(GX.open==='detd')fillInfo();
  // the game-over card sits over the lower part of the screen
  if(st==='over'&&bd){const r=bd.getBoundingClientRect();const top=Math.round(r.top+r.height*.28);R.style.setProperty('--dz-t',top+'px');R.style.setProperty('--dz-l','0px');R.style.setProperty('--dz-w',innerWidth+'px');R.style.setProperty('--dz-h',(innerHeight-top)+'px')}
  BF.ghostPlace()};
})();


// toggles are real switches: role=switch + aria-checked follow the state, and every tap leaves a visible trace (Reset tips says so)
(function(){const sw=()=>{try{const m=document.getElementById('musbtn'),s=document.getElementById('speedbtn'),n=document.getElementById('sndbtn');
  const set=(e,v)=>{if(!e)return;if(e.getAttribute('role')!=='switch')e.setAttribute('role','switch');if(e.getAttribute('aria-checked')!==String(v))e.setAttribute('aria-checked',String(v))};
  set(m,typeof musicOn==='function'?!!musicOn():false);set(s,!!(typeof UI!=='undefined'&&UI.quick));set(n,!(typeof UI!=='undefined'&&UI.mute));
  for(const t of document.querySelectorAll('.gxh-set [data-gxh=tips]')){if(t.getAttribute('role')!=='radio')t.setAttribute('role','radio');if(t.getAttribute('aria-checked')!==String(t.getAttribute('aria-pressed')==='true'))t.setAttribute('aria-checked',String(t.getAttribute('aria-pressed')==='true'))}}catch(e){}};
  setInterval(sw,500);
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#musbtn,#speedbtn,#sndbtn,.gxh-set button');if(!t)return;
    t.setAttribute('data-tapn',String((+t.getAttribute('data-tapn')||0)+1));setTimeout(sw,80);
    if(t.dataset.gxh==='reset'&&!t.dataset.rs){t.dataset.rs=1;const o=t.textContent;t.textContent='Tips reset ✓';setTimeout(()=>{t.textContent=o;delete t.dataset.rs},1800)}},true)})();

// drag the real pawn onto a glowing place (owner 8 Nov: "drag the real piece, legal spots glow, it snaps with a vibrate tick").
// A plain tap still works as before; a drag picks the pawn up, the nearest glowing place lights up, and the drop opens that place.
(function(){let d=null,swallow=0;const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}};
  const near=(x,y)=>{let best=null,bd=60;for(const g of document.querySelectorAll('.spot:not(.no) .hit')){const r=g.getBoundingClientRect();const dx=r.left+r.width/2-x,dy=r.top+r.height/2-y,dd=Math.hypot(dx,dy);if(dd<bd){bd=dd;best=g}}return best};
  document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#bf .bfpw');if(!b||!BF.on||PHO.st!=='plan2')return;d={b,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,el:null,hot:null}},true);
  document.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<14)return;d.on=true;
      if(!d.b.classList.contains('on'))d.b.click();const el=d.b.cloneNode(true);el.removeAttribute('data-pawn');el.className+=' bfdrag';el.setAttribute('aria-hidden','true');document.body.appendChild(el);d.el=el;buzz()}
    d.el.style.transform=`translate(${e.clientX-28}px,${e.clientY-60}px) scale(1.15)`;const h=near(e.clientX,e.clientY);if(h!==d.hot){if(d.hot)d.hot.parentNode.classList.remove('hot');if(h){h.parentNode.classList.add('hot');buzz()}d.hot=h}},true);
  const up=e=>{if(!d||e.pointerId!==d.id)return;const dd=d;d=null;if(!dd.on)return;if(dd.el)dd.el.remove();swallow=Date.now()+400;const g=near(e.clientX,e.clientY);if(dd.hot)dd.hot.parentNode.classList.remove('hot');
    if(g&&e.type==='pointerup'){buzz();setTimeout(()=>{swallow=0;g.click()},0)}};
  document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
  document.addEventListener('click',e=>{if(Date.now()<swallow){swallow=0;e.stopPropagation();e.preventDefault()}},true);
  // a small tick when a job lands in the plan, however it was placed
  let n=-1;setInterval(()=>{try{if(!BF.on||!G||!G.plan)return;const k=G.plan.acts.reduce((s,a)=>s+a.pw.length,0);if(n>=0&&k>n)buzz();n=k}catch(e){}},200)})();

// ===================== the table mat: the board game's own boards, as physical pieces =====================
// Owner 19 Dec: "does not look like the board game, it is very boring, there is no strategy".
// The real game is played on an action board, a supply, threat slots and one mat per castaway. The island alone hid all of it.
// The places (spots, above) are the action board; this mat keeps the reference: round track with weather, supply, castaway mats.
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clean=s=>String(s||'').replace(/^[^A-Za-z0-9+]+/,'').trim();
// ---------- tracks ----------
function roundTrack(){const wx=wxTab()||{};let h='';for(let r=1;r<=G.rounds;r++){const w=(wx[r]||[]);const cls=r<G.round?'past':r===G.round?'now':'';
    h+=`<span class="rt ${cls}" title="Day ${r}${w.length?': weather '+w.join(', '):''}"><b>${r}</b>${w.length?`<i class="wx ${w.includes('snow')?'snow':'rain'}"></i>`:''}${r===G.round?'<u class="mk-r"></u>':''}</span>`}
  return `<div class="mtrack" aria-label="Day ${G.round} of ${G.rounds}">${h}</div>`}
function moraleTrack(){let h='';for(let m=-3;m<=3;m++)h+=`<span class="mm ${m===G.morale?'now':''} ${m<0?'neg':m>0?'pos':''}">${m>0?'+'+m:m}</span>`;return `<div class="mmor" aria-label="Morale ${G.morale}"><em>Morale</em>${h}</div>`}
function stack(kind,n,label){return `<span class="tok ${n?'':'zero'}" title="${E(label)}" aria-label="${E(label)}">${TK(kind,n)}<small>${E(label.split(' ')[0])}</small></span>`}
function supply(){const R=G.res;let eat=0;try{eat=eatersNeed()}catch(e){}
  const camp=[['Shelter',G.camp.shelter?1:0,1],['Roof',G.camp.roof,4],['Wall',G.camp.pal,4],['Weapon',G.weapon,5]];
  return `<div class="msup"><div class="toks">${stack('food',R.food,`Food (camp eats ${eat})`)}${R.pfood?stack('pfood',R.pfood,'Dried food'):''}${stack('wood',R.wood,'Wood')}${stack('fur',R.fur,'Fur')}</div>
    <div class="campl">${camp.map(([n,v,mx])=>`<span class="cl ${v?'':'none'}" title="${n} ${v}"><small>${n}</small><span class="pips">${Array.from({length:mx},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('')}</span></span>`).join('')}</div></div>`}
function goalLine(){if(G.scen==='marooned'){const p=G.sc.pile||0;return `<div class="mgoal"><span class="gf ${has('fire')?'ok':''}">${has('fire')?'✓':'○'} Fire</span><span class="gp"><i style="width:${Math.round(p/15*100)}%"></i></span><b>${p}/15 wood</b><small>signal pile · days 10–12</small></div>`}
  try{return `<div class="mgoal"><small>${E(SC().goal?SC().goal():SCENARIOS[G.scen].x).slice(0,90)}</small></div>`}catch(e){return ''}}
// ---------- castaway mats ----------
function mats(){return `<div class="mcast">${G.chars.filter(c=>!c.npc||!c.dead).map(c=>{const C=CHARS[c.k];if(!C)return '';let life='';for(let i=1;i<=C.die;i++)life+=`<i class="${i<=c.w?'hurt':''} ${C.arrows&&C.arrows.includes(i)?'arw':''} ${i===C.die?'skull':''}"></i>`;
    return `<div class="cmat ${c.dead?'dead':''}" style="--pc:${PCOL[c.i%6]}"><img src="media/camp-${E(c.k)}.webp" alt="" onerror="this.remove()"><div class="cm"><b>${E(c.nm)}${c.i===G.first?' <i class="fp">★</i>':''}</b><span class="life" aria-label="${C.die-c.w} life left">${life}</span><span class="det" aria-label="${c.det} determination">${'<u></u>'.repeat(Math.min(c.det,8))}${c.det?`<small>${c.det}</small>`:'<small>0 resolve</small>'}</span></div></div>`}).join('')}</div>`}
function matHtml(){if(!G||G.over)return '';const wide=innerWidth>=1024;try{return `<section class="tmat" aria-label="The table">${wide?`<div class="tlatest"><h3>Latest</h3><ol>${(G.log||[]).filter(l=>storyIdx()<0||l.i<=((UI.beats[storyIdx()+1]||{}).n0||G.logN)).slice(0,5).map(l=>`<li class="${l.c}">${E(l.t)}</li>`).join('')}</ol></div>`:''}<details class="mmore" ${(UI.mmore==null?wide:UI.mmore)?'open':''} ontoggle="UI.mmore=this.open"><summary>Camp status: supplies, days, castaways</summary>${withView(()=>supply()+roundTrack()+goalLine()+mats())}</details></section>`}catch(e){console.error(e);return ''}}
window.matHtml=matHtml;
})();
