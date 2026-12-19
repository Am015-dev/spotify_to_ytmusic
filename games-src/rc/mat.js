// ===================== the table mat: the board game's own boards, as physical pieces =====================
// Owner 19 Dec: "does not look like the board game, it is very boring, there is no strategy".
// The real game is played on an action board, a supply, threat slots and one mat per castaway. The island alone hid all of it.
// The mat shows them as the table does: round track with weather, morale track, token stacks, the two threat cards,
// the action board (one space per action, each opens its job cards with cost, pawns, risk and reward), and the castaway mats.
// Tapping a job card places the pawn in hand (same path as every other place: data-place -> doPlace -> place()).
const MAT={open:null};
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clean=s=>String(s||'').replace(/^[^A-Za-z0-9+]+/,'').trim();
const SPACES=[['threat','Threats'],['hunt','Hunt'],['build','Build'],['gather','Gather'],['explore','Explore'],['camp','Camp & rest']];
const TYPES={threat:['threat'],hunt:['hunt'],build:['build'],gather:['gather'],explore:['explore'],camp:['camp','rest']};
function rows(k){try{return catRows(k)}catch(e){return []}}
function odds(type){try{if(['build','gather','explore'].includes(type))return diceOdds(type).s}catch(e){}return null}
// the trade-off line of a job: how many pawns, and what one pawn risks
function risk(r){let n;try{n=actNeed({type:r.type,tgt:r.tgt,alt:r.alt||0,pw:[]})}catch(e){return ''}
  if(n.roll){const s=odds(r.type);return `<span class="mk roll">${n.need} pawn${n.need>1?'s':''}: ${s!=null?s+'% ':''}dice</span><span class="mk sure">${n.max}: sure</span>`}
  return `<span class="mk sure">${n.need} pawn${n.need>1?'s':''}: sure</span>`}
// can the camp pay for this job (same test as the island pop-up)? a job already planned is paid already
function payable(r,cur){try{if(findAct(r.type,r.tgt))return true;const a={type:r.type,tgt:r.tgt,alt:r.alt||0,pw:[cur.id]};if(afford(a))return true;if(r.type==='build'&&['shelter','roof','pal'].includes(r.tgt.k))for(const pay of ['fur','wood']){a.pay=pay;if(afford(a))return true}return false}catch(e){return true}}
function recFor(){try{const c=curPawn();if(!c)return null;return recPlan().map[c.id]||null}catch(e){return null}}
function isRec(r,rec){return rec&&rec.type===r.type&&JSON.stringify(rec.tgt)===JSON.stringify(r.tgt)&&(rec.alt||0)===(r.alt||0)}
function spaceOf(type){for(const [k] of SPACES)if(TYPES[k].includes(type))return k;return null}
function pawnsOn(k){return G.plan.acts.filter(a=>TYPES[k].includes(a.type)).reduce((n,a)=>n.concat(a.pw),[])}
function disc(pid){let c='#8d8d8d';const m=/^c(\d+)_/.exec(pid||'');if(m)c=PCOL[(+m[1])%6];else if(pid==='fri')c='#f3f3f3';else if(pid==='dog')c='#9b6bd6';return `<i class="mdisc" style="--pc:${c}"></i>`}
// ---------- tracks ----------
function roundTrack(){const wx=wxTab()||{};let h='';for(let r=1;r<=G.rounds;r++){const w=(wx[r]||[]);const cls=r<G.round?'past':r===G.round?'now':'';
    h+=`<span class="rt ${cls}" title="Day ${r}${w.length?': weather '+w.join(', '):''}"><b>${r}</b>${w.length?`<i class="wx ${w.includes('snow')?'snow':'rain'}"></i>`:''}${r===G.round?'<u class="mk-r"></u>':''}</span>`}
  return `<div class="mtrack" aria-label="Day ${G.round} of ${G.rounds}">${h}</div>`}
function moraleTrack(){let h='';for(let m=-3;m<=3;m++)h+=`<span class="mm ${m===G.morale?'now':''} ${m<0?'neg':m>0?'pos':''}">${m>0?'+'+m:m}</span>`;return `<div class="mmor" aria-label="Morale ${G.morale}"><em>Morale</em>${h}</div>`}
function stack(kind,n,label){const k=Math.min(n,6);let t='';for(let i=0;i<k;i++)t+=`<i style="--i:${i}"></i>`;return `<span class="tok ${kind} ${n?'':'zero'}" title="${E(label)}" aria-label="${E(label)}"><span class="pile">${t}</span><b>${n}</b><small>${E(label.split(' ')[0])}</small></span>`}
function supply(){const R=G.res;let eat=0;try{eat=eatersNeed()}catch(e){}
  const camp=[['Shelter',G.camp.shelter?1:0,1],['Roof',G.camp.roof,4],['Wall',G.camp.pal,4],['Weapon',G.weapon,5]];
  return `<div class="msup"><div class="toks">${stack('food',R.food,`Food (camp eats ${eat})`)}${R.pfood?stack('pfood',R.pfood,'Dried food'):''}${stack('wood',R.wood,'Wood')}${stack('fur',R.fur,'Fur')}</div>
    <div class="campl">${camp.map(([n,v,mx])=>`<span class="cl ${v?'':'none'}" title="${n} ${v}"><small>${n}</small><span class="pips">${Array.from({length:mx},(_,i)=>`<i class="${i<v?'on':''}"></i>`).join('')}</span></span>`).join('')}</div></div>`}
function goalLine(){if(G.scen==='marooned'){const p=G.sc.pile||0;return `<div class="mgoal"><span class="gf ${has('fire')?'ok':''}">${has('fire')?'✓':'○'} Fire</span><span class="gp"><i style="width:${Math.round(p/15*100)}%"></i></span><b>${p}/15 wood</b><small>signal pile · days 10–12</small></div>`}
  try{return `<div class="mgoal"><small>${E(SC().goal?SC().goal():SCENARIOS[G.scen].x).slice(0,90)}</small></div>`}catch(e){return ''}}
function threats(){const sl=G.ev.threat||[];return `<div class="mthr">${[1,0].map(i=>{const k=sl[i];const c=k&&CARD[k];return `<div class="tcard ${c?'':'empty'} ${i===0?'hot':''}" ${c?`data-mspace="threat"`:''}>${c?`<b>${E(c.th.n)}</b><small>${i===0&&sl[1]?'strikes at next dawn':'waiting'}</small>`:`<small>${i===0?'strike slot':'next slot'}</small>`}</div>`}).join('')}</div>`}
// ---------- the action board ----------
function board(){const cur=planOpen()&&!allAI()?curPawn():null;const rec=recFor();
  if(MAT.open==null||MAT._r!==G.round){MAT._r=G.round;MAT.open=rec?spaceOf(rec.type):'build'}
  const sp=SPACES.map(([k,n])=>{const rs=rows(k).filter(r=>TYPES[k].includes(r.type));const ok=rs.filter(r=>!r.why).length;const pw=pawnsOn(k);
    return `<button class="msp ${MAT.open===k?'on':''} ${ok?'':'dim'} ${rec&&spaceOf(rec.type)===k?'rec':''}" data-mspace="${k}" aria-pressed="${MAT.open===k}"><span class="ai" data-a="${k==='camp'?'camp':k}"></span><b>${n}</b><span class="spw">${pw.map(disc).join('')||`<small>${ok} job${ok===1?'':'s'}</small>`}</span></button>`}).join('');
  const k=MAT.open;const rs=rows(k).filter(r=>TYPES[k].includes(r.type));const ok=rs.filter(r=>!r.why),no=rs.length-ok.length;
  const cards=ok.map(r=>{const key=encodeURIComponent(JSON.stringify({type:r.type,tgt:r.tgt,alt:r.alt||0}));const a=typeof findActAny==='function'?findActAny(r.type,r.tgt,r.alt):null;
      const pw=cur?(placeWhy(cur.id,r.type,r.tgt,r.alt)||(payable(r,cur)?null:'not enough wood or fur')):'no pawn in hand';const parts=String(r.sub||'').split(' · ');const art=r.type==='build'&&r.tgt&&r.tgt.k&&INVENTIONS[r.tgt.k]?artImg('inv',r.tgt.k,'jart'):'';
      return `<button class="jc ${isRec(r,rec)?'rec':''} ${a?'has':''} ${pw?'no':''}" data-place="${key}" ${pw?`aria-disabled="true" title="${E(pw)}"`:''}>${art}<b class="jt">${isRec(r,rec)?'<i class="star">★</i>':''}${E(clean(r.title))}</b><span class="jg">${E(parts[0]||'')}</span>${parts.length>1?`<span class="jx">${E(parts.slice(1).join(' · ').slice(0,90))}</span>`:''}<span class="jr">${risk(r)}</span>${a?`<span class="jon">${a.pw.map(disc).join('')}</span>`:''}</button>`}).join('');
  return `<div class="mboard"><div class="msps">${sp}</div><div class="mjobs" aria-label="${E(k)} jobs">${cards||'<p class="mnone">Nothing to do here today.</p>'}${no?`<p class="mlater">${no} more later</p>`:''}</div></div>`}
// ---------- castaway mats ----------
function mats(){return `<div class="mcast">${G.chars.filter(c=>!c.npc||!c.dead).map(c=>{const C=CHARS[c.k];if(!C)return '';let life='';for(let i=1;i<=C.die;i++)life+=`<i class="${i<=c.w?'hurt':''} ${C.arrows&&C.arrows.includes(i)?'arw':''} ${i===C.die?'skull':''}"></i>`;
    return `<div class="cmat ${c.dead?'dead':''}" style="--pc:${PCOL[c.i%6]}"><img src="media/camp-${E(c.k)}.webp" alt="" onerror="this.remove()"><div class="cm"><b>${E(c.nm)}${c.i===G.first?' <i class="fp">★</i>':''}</b><span class="life" aria-label="${C.die-c.w} life left">${life}</span><span class="det" aria-label="${c.det} determination">${'<u></u>'.repeat(Math.min(c.det,8))}${c.det?`<small>${c.det}</small>`:'<small>0 resolve</small>'}</span></div></div>`}).join('')}</div>`}
function matHtml(){if(!G||G.over)return '';try{return `<section class="tmat" aria-label="The table">${planOpen()&&!allAI()?board():''}${threats()}${supply()}${roundTrack()}${goalLine()}${mats()}</section>`}catch(e){console.error(e);return ''}}
window.matHtml=matHtml;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mspace]');if(b){MAT.open=b.dataset.mspace;try{sfx('click')}catch(x){}refresh();return}
  const j=e.target.closest&&e.target.closest('.tmat [data-place]');if(j){if(j.getAttribute('aria-disabled')==='true'){e.stopPropagation();try{BF.say(j.title||'Not with this pawn')}catch(x){}return}try{const c=curPawn();if(c)UI.sel=c.id}catch(x){}}},true);
})();
