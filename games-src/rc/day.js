// ---------- the day plays out on the table: one scene after the other, each with its reason, at a pace a person can follow ----------
// The engine has already worked the day out as scenes (UI.beats) with a snapshot each. This file shows them: walk, dice, result, goods, wounds.
const T={done:0,cur:null,n:0,busy:false,tok:0,show:null,say:null,at:null,ring:null,skip:false,wake:null,poke:null,ask:null,night:0};
UI.pace='calm';try{UI.pace=localStorage.getItem('swi_pace')||'calm'}catch(e){}
const PACE={calm:1,fast:.45,tap:1};
function storyIdx(){if(!G)return -1;for(let i=0;i<UI.beats.length;i++)if(UI.beats[i].id>T.done)return i;return humanQ()?UI.beats.length-1:-1}
function storyActive(){return storyIdx()>=0}
function withView(fn){return withState(T.show,fn)}
function dayReset(done){T.tok++;Object.assign(T,{done:done||0,cur:null,n:0,busy:false,show:null,say:null,at:null,ring:null,skip:false,ask:null,night:0});const f=$('#fly');if(f)f.innerHTML='';const w=T.wake;T.wake=null;if(w)w();const p=T.poke;T.poke=null;if(p)p()}
// a rest: ends by itself, or at a tap (a tap hurries). In "wait for my tap" long rests end only at a tap; a card (long 2) always waits.
function rest(ms,long){if(!ANIM||T.skip||UI.sim)return Promise.resolve();return new Promise(r=>{let t=0;const end=()=>{clearTimeout(t);T.wake=null;T.wait=false;paintSay();r()};T.wake=end;if((long===2||long&&UI.pace==='tap')&&!allAI()){T.wait=true;paintSay()}else t=setTimeout(end,ms*PACE[UI.pace]/(UI.speed||1))})}
const show=(s)=>{T.show=s;paint()};
const say=o=>{T.say=o;paintSay();const l=$('#live');if(l&&o)l.textContent=[o.h,o.t].filter(Boolean).join('. ').replace(/<[^>]+>/g,'')};
async function playDay(){if(T.busy||!G||UI.modal)return;T.busy=true;const tok=T.tok,old=()=>tok!==T.tok||!G;
  try{for(;;){const i=storyIdx();if(i<0)break;const b=UI.beats[i];
      if(T.cur!==b.id){T.cur=b.id;T.n=b.n0;await beatIn(i,b);if(old())return}
      const j=UI.beats.findIndex(x=>x.id===b.id);if(j<0)continue;
      await beatRest(j);if(old())return;
      const k=UI.beats.findIndex(x=>x.id===b.id);
      if(k<UI.beats.length-1){T.done=b.id;continue}
      if(!G.q){if(beatLines(k).some(l=>l.i>T.n))continue;T.done=b.id;continue}
      const sig=G.q.title+G.logN;T.show=null;T.skip=false;T.ask=humanQ();if(!T.ask)say({h:'Please wait',t:netOn()?`${netWho(G.q.who)} decides: ${plain(G.q.title)}`:'The castaways decide.'});else T.say=null;
      
      paint();if(T.ask&&G.q.opts.some(o=>qpos(o)!=null)){page('isle');paint()}while(!old()&&G.q&&G.q.title+G.logN===sig)await new Promise(r=>T.poke=r);T.ask=null;if(old())return;paint()}
  }catch(e){console.error(e)}finally{if(tok===T.tok){T.busy=false;T.show=null;T.say=null;T.at=null;T.ring=null;T.skip=false;T.night=0;clearDice();paint();schedule();if(G&&G.over)renderModal()}}}
// ---------- opening of a scene ----------
const workers=pw=>{const n={};for(const id of pw){const p=pawnInfo(id);if(!p||p.x&&id!=='dog')continue;const k=p.c!=null?'the '+P(p.c).nm:p.f?handN().replace(/^The /,'the '):'the '+pawnLabel(p).toLowerCase();n[k]=1}const a=Object.keys(n);return cap(a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||'We')};
const DOES={threat:'',hunt:'goes hunting',explore:'explores the jungle',camp:'tidies the camp',rest:'rests'};
function doingWords(d,s){const w=withState(s,()=>workers(d.pw)),many=w.includes(' and ');const v=(one,all)=>many?all:one;switch(d.type){case 'hunt':return `${w} ${v('goes','go')} hunting.`;case 'explore':return `${w} ${v('explores','explore')} the jungle.`;case 'camp':return `${w} ${v('tidies','tidy')} the camp.`;case 'rest':return `${w} ${v('rests','rest')}.`;case 'threat':return `${w} ${v('deals','deal')} with ${withState(s,()=>jobName(d.type,d.tgt))}.`;default:return `${w} ${withState(s,()=>jobName(d.type,d.tgt)).toLowerCase().replace(/^\w+/,x=>many?x:/ch$/.test(x)?x+'es':x+'s')}.`}}
// who did the job this card came from
function actorN(i){for(let k=i;k>=0;k--){const x=UI.beats[k];if(x.kind==='act')return x.data.actor>=0?P(x.data.actor).nm:handN()}return 'Somebody'}
const cardW=(ops,i)=>plain(opsText(ops)).replace(/the acting character|whoever does it/gi,actorN(i));
async function beatIn(i,b){const d=b.data||{},prev=i>0?beatState(i-1):beatState(i),k=b.kind;
  const quiet=['intro','plan','finds','morning','prod'].includes(k)||k==='dawn'&&b.round===1;
  if(k!=='adventure'&&k!=='mystery'&&k!=='fight'&&k!=='hstory'){T.at=null;T.ring=null;clearDice()}
  T.night=k==='night'?2:k==='weather'?1:k==='daysum'||k==='over'?T.night:0;
  // the forecast at the top belongs to today's evening: at night and in the morning there is none
  T.part=k==='night'||k==='daysum'||k==='over'?'night':['go','act','adventure','mystery','fight','hstory','finds','weather'].includes(k)&&T.part!=='morning'||k==='go'?'day':'morning';
  if(!quiet)show(prev);
  switch(k){
  case 'dawn':if(b.round>1){sfx('round');say({h:`Day ${b.round} of ${lastDay()}`,t:'A new morning.'});await rest(1100)}break;
  case 'event':{sfx('event');page('camp');T.ring='t1';paint();const w=withState(prev,()=>cardTold(d.card,d.late));
    say({ev:1,pic:'media/icon-act-threat.webp',h:`New card: ${w.name}`,t:`Now: ${w.now}`,s:d.late?w.can:`We can: ${w.can}`,s3:w.leave?`If we leave it for 2 mornings: ${w.leave}`:''});await rest(3400,2);break}
  case 'threat':{const c=CARD[d.card];sfx('bad');page('camp');T.ring='t0';paint();say({pic:'media/icon-act-threat.webp',h:`${c.n} strikes`,t:`Nobody dealt with it. ${sent(plain(opsText(c.te))||'nothing happens')}`,c:'bad',ev:1});await rest(2400,2);break}
  case 'go':sfx('click');say({h:'The day begins',t:'One job after the other.'});await rest(1000);break;
  case 'act':{const id=placeOfAct({type:d.type,tgt:d.tgt});page(placeArea(id));T.ring=id;paint();say({h:doingWords(d,prev),t:d.dice?'Not enough pawns to be sure: the dice decide.':'Enough pawns: no dice.'});
    sfx('place');await withState(prev,()=>walk(d.pw,id));T.at={id,pw:d.pw};paint();if(!d.dice)await rest(700);else{await rest(300);await throwDice(d.dice,id,null)}break}
  case 'adventure':{const c=CARD[d.card];sfx('mystery');say({pic:'media/back-default.webp',h:`Surprise card: ${c.n}`,t:c.decide?'We may choose.':cardW(c.ops,i)||'Nothing happens now.',s:c.shuffle&&c.ev?`It may come back later as “${c.ev.n}”.`:''});await rest(2800,1);break}
  case 'mystery':{const c=CARD[d.card];sfx('mystery');say({pic:'media/back-default.webp',h:`Mystery card: ${c.n}`,t:cardW(c.ops,i)||(KEEPX[c.k]?'We keep it. '+KEEPX[c.k]:'Nothing happens now.')});await rest(2600,1);break}
  case 'hstory':{const c=CARD[d.card];sfx('mystery');say({pic:'media/icon-act-hunt.webp',h:c.ops?`On the hunt: ${c.n}`:`A rare plant: ${c.n}`,t:!c.ops?cardW(c.ev,i):c.ops.some(o=>o[0]==='pick')?'No animal yet. We may choose.':cardW(c.ops,i),s:G.hstoryTold||!c.ops?'':'Stories lie between the animals. The hunter does what the card says.'});G.hstoryTold=1;await rest(2800,1);break}
  case 'fight':{const B=BEAST[d.beast]||(d.str!=null?{str:d.str}:null),w=prev.weapon;sfx('fight');say({pic:d.beast?artUrl('beast-'+d.beast):'media/icon-act-hunt.webp',h:cap(d.name||'A beast'),t:B?`Strength ${B.str} against our weapon ${w}${B.str>w?`: ${pl(B.str-w,'life','life')} at risk.`:': we are strong enough.'}`:'We have to fight.'});await rest(2200,1);break}
  case 'weather':{page('camp');say({h:'Evening',t:beatLines(i).some(l=>/Weather: calm/.test(l.t))?'The sky is clear. No rain tonight.':'We look at the sky.'});await rest(1100);break}
  case 'night':sfx('night');page('camp');say({h:'Night',t:'We eat and sleep.'});await rest(1100);break;
  case 'over':break}}
// ---------- the lines of a scene: said one at a time, with the piece that moves ----------
const HUSH=/ rolls for | is added to this round.s weather|^The card is shuffled|^The day.s haul|^Used: | is now the first player|^The other |^Weather: calm|Not enough wood to keep warm|^No shelter: everyone|^-\d+ | deals with | gathers \d|^A \?"? ?marker|^Reroll of/;
// consecutive losses with the same cause are one sentence
function dayLines(ls){const o=[];for(const l of ls){if(!MEANINGFUL(l))continue;const w=/^(.+?) takes (\d+) wounds?(?: \((.+)\))?\./.exec(l.t);const L=o[o.length-1];
    if(w){const why=w[3]||'';if(L&&L.w&&L.why===why&&L.n===+w[2]&&!L.who.includes(w[1])){L.who.push(w[1]);continue}o.push({w:1,who:[w[1]],n:+w[2],why,c:'bad'});continue}
    const g=/^\+(\d+) (food|wood|fur|dry food|non-perishable food)( \(arrives)?/.exec(l.t);
    if(g){const k=/ food/.test(g[2])?'pfood':g[2];if(L&&L.g)L.g.push([k,+g[1]]);else o.push({g:[[k,+g[1]]],fut:!!g[3],c:'good'});continue}
    const f1=/^First (\w+) found/.exec(l.t);if(f1&&L&&/New land/.test(L.t||'')){L.more=` Tools that need ${/^plains$/.test(f1[1])?'a plain':f1[1]} can be made now.`;continue}
    if(L&&/ fails\.$/.test(L.t||'')&&/gains 2 determination/.test(l.t)){L.more=` ${l.t.split(' gains')[0]} learns from it: 2 determination.`;continue}
    o.push({t:l.t,c:l.c,hush:HUSH.test(l.t)})}return o}
function wLine(x){const a=x.who;return `${a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]} ${a.length>1?'lose':'loses'} ${x.n} life${a.length>1?' each':''}${x.why?': '+x.why:''}.`}
// the display copy follows the sentence that is being said (so a heart leaves when its reason is read)
function applyLine(s,x){let m;if(x.w){for(const nm of x.who){const c=s.chars.find(c=>c.nm===nm);if(c)c.w+=x.n}return}if(x.g){for(const [k,n] of x.g)(x.fut?s.fut:s.res)[k]+=n;return}
  if((m=/^-(\d+) (food|wood|fur|dry food)/.exec(x.t))){const k=m[2]==='dry food'?'pfood':m[2],a=Math.min(+m[1],s.res[k]);s.res[k]-=a;if(k==='food')s.res.pfood=Math.max(0,s.res.pfood-(m[1]-a));return}
  if((m=/^(\d+) food spoils/.exec(x.t)))s.res.food=Math.max(0,s.res.food-m[1]);
  if((m=/^Production: \+(\d+) food, \+(\d+) wood/.exec(x.t))){s.res.food+=+m[1];s.res.wood+=+m[2]}
  if((m=/^(.+?) heals (\d+)/.exec(x.t))){const c=s.chars.find(c=>c.nm===m[1]);if(c)c.w=Math.max(0,c.w-m[2])}}
function lineWords(x){return lineWord1(x)+(x.more||'')}
function lineWord1(x){if(x.w)return wLine(x);if(x.g){const l=x.g.map(([k,n])=>resW(k,n));return `${l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]} for the camp${x.fut?', from this evening on':''}.`}let m;const t=x.t;
  if((m=/^Everyone eats \((\d+) food\)/.exec(t)))return `Everyone eats: ${m[1]} food.`;
  if((m=/^Production: \+(\d+) food, \+(\d+) wood/.exec(t)))return +m[1]||+m[2]?`Our camp gives ${[+m[1]?m[1]+' food':'',+m[2]?m[2]+' wood':''].filter(Boolean).join(' and ')}.`:'Our camp gives nothing today.';
  if((m=/^First (\w+) found/.exec(t)))return `First ${m[1]} found: tools that need ${m[1]} can be made now.`;
  if((m=/^New land at place \d+: (\w+)(?: with (.+?))?(, a natural shelter)?\.$/.exec(t.trim())))return `New land: ${m[1]}${m[2]?' with '+m[2].replace('parrot','birds'):''}${m[3]?' and a cave to sleep in':''}.`;
  if((m=/^Weather: .*→ (.+)\.$/.exec(t)))return cap(m[1].replace(/\b0 (rain|snow) clouds?,? ?/g,'').replace(/, $/,'').replace(/^$/,'no clouds'))+' tonight.';
  if((m=/^(\d+) clouds? gets? past the roof: (.*)$/.exec(t)))return `${pl(+m[1],'cloud')} over our roof: ${m[2]}`;
  if((m=/^(\d+) food spoils overnight/.exec(t)))return `${m[1]} fresh food spoils. Only dry food keeps.`;
  if((m=/^A "\?" marker goes on the (\w+) action/.exec(t)))return `Next time we ${m[1]}, a surprise card comes too.`;
  if(/ fails\.$/.test(t))return 'The job is not done.';
  return plain(t)}
async function beatRest(i){const b=UI.beats[i],k=b.kind;const ls=beatLines(i).filter(l=>l.i>T.n);const last=i===UI.beats.length-1;
  if(k==='plan'){if(ls.length&&T.n>b.n0){const l=ls.filter(MEANINGFUL).pop();if(l)toast(plain(l.t))}T.n=ls.length?ls[ls.length-1].i:T.n;return}
  if(k==='over'||k==='intro'){T.n=1e9;return}
  if(k==='daysum'){await dayEnd(i,b);T.n=1e9;return}
  const re=ls.find(l=>/^Reroll of the (\w+) die/.test(l.t));
  if(k==='act'&&b.data.dice&&re)await throwDice(b.data.dice,T.at&&T.at.id,/the (\w+) die/.exec(re.t)[1]);
  if(ls.length)T.n=ls[ls.length-1].i;const xs=dayLines(ls);if(!xs.length){if(k!=='go'&&!last)T.show=beatState(i);return}
  const s=JSON.parse(JSON.stringify(Object.assign({},i>0&&T.show===null?beatState(i-1):T.show||beatState(i),{log:[],stk:[]})));
  if(k==='prod'||k==='morning'){page('camp');T.show=s}
  const said=[];
  for(const x of xs){applyLine(s,x);
    if(/New land/.test(x.t||'')){sfx('explore');s.map=beatState(i).map}if(/^(Lava|Ash) /.test(x.t||'')){page('isle');s.map=beatState(i).map}
    const from=T.at?T.at.id:'h'+G.camp.pos;
    if(x.w){sfx('wound');show(s);for(const nm of x.who){const c=G.chars.find(c=>c.nm===nm);if(c)fly('life',T.at?plEl(T.at.id):$('#say'),$(`[data-who="${c.i}"]`),1)}}
    else if(x.g){sfx('good');await Promise.all(x.g.map(([k,n])=>fly(k,plEl(from)||$('#say'),storeEl(k),Math.min(4,n))));show(s)}
    else if(/^Production/.test(x.t)){const m=/\+(\d+) food, \+(\d+) wood/.exec(x.t);sfx('good');fly('food',plEl('h'+G.camp.pos),storeEl('food'),Math.min(3,+m[1]));await fly('wood',plEl('h'+G.camp.pos),storeEl('wood'),Math.min(3,+m[2]));show(s)}
    else show(s);
    if(x.hush)continue;
    const t=lineWords(x),bad=x.c==='bad';said.push(t);if(bad&&!x.w)sfx('bad');
    say({h:sayHead(k,b,i),t,c:bad?'bad':x.c==='good'?'good':'',pic:T.say&&['fight','adventure','event','threat','mystery','hstory'].includes(k)?T.say.pic:''});
    await rest(bad||x.c==='big'||x.c==='good'?1900:1200,bad||x.c==='big')}
  if(k==='act'&&!said.length)await rest(600);
  if(!last)show(beatState(i))}
function sayHead(k,b,i){return k==='act'?(b.data.dice?(b.data.dice.s?'It works':'It fails'):'Done'):({weather:'Evening',night:'Night',prod:'Morning',morning:'Morning',finds:'Back in camp',event:'New card',threat:'The card strikes',adventure:'Surprise',mystery:'Mystery',hstory:'On the hunt',fight:'The fight'})[k]||`Day ${b.round}`}
// ---------- the evening: one line, what the day brought and what it cost ----------
function dayLine(i){const {A,B}=daySumData(i);if(!A||!B)return {t:'The day is over.'};const g=[],c=[];
  const nw=B.map.filter((m,j)=>m.tile!=null&&A.map[j].tile==null).map(m=>tileOf(m.tile).terr);if(nw.length)g.push('new land ('+nw.join(', ')+')');
  const sh=withState(A,hasShelter),s2=withState(B,hasShelter);if(!sh&&s2)g.push('a shelter');if(B.camp.roof>A.camp.roof)g.push('a better roof');if(B.camp.pal>A.camp.pal)g.push('a stronger palisade');if(B.weapon>A.weapon)g.push('a better weapon');
  for(const k in B.inv.built)if(!A.inv.built[k])g.push(k==='fire'?'fire':invReq(k).n.toLowerCase());if(B.sc.pile>A.sc.pile)g.push(`${B.sc.pile-A.sc.pile} wood on the signal pile`);
  const wd=B.res.wood-A.res.wood;if(wd>0)g.push(wd+' wood');if(B.res.pfood>A.res.pfood)g.push((B.res.pfood-A.res.pfood)+' dry food');if(B.res.fur>A.res.fur)g.push((B.res.fur-A.res.fur)+' fur');
  B.chars.forEach((x,j)=>{const o=A.chars[j];if(o&&x.w>o.w)c.push(`${x.nm} ${x.w-o.w} life`);if(o&&B.dark&&x.s>o.s)c.push(`${x.nm} ${x.s-o.s} mind`)});if(B.morale<A.morale)c.push('some morale');
  return {t:`It brought ${g.length?g.join(', '):'nothing new'}.`,s:c.length?`It cost ${c.join(', ')}.`:B.dark?'It cost nobody any life or mind.':'It cost nobody any life.',bad:!g.length}}
async function dayEnd(i,b){show(beatState(i));T.skip=false;const w=dayLine(i);say({h:`Day ${b.data.round} is over`,t:w.t,s:w.s,btn:`Go on to day ${b.data.round+1}`,more:dayChanges(i)});sfx('round');
  if(!ANIM)return;if(allAI())return rest(1800);await new Promise(r=>{T.wake=null;T.next=r});T.next=null;sfx('click')}
// ---------- pieces that move: pawns walk, dice tumble and rest, goods fly to the camp ----------
const box=e=>e&&e.getBoundingClientRect();const plEl=id=>id&&document.querySelector(`#board [data-id="${/^c\d/.test(id)?'h'+id.slice(1):id}"]`);const storeEl=k=>document.querySelector(`.store[data-k="${k}"]`);
function glide(node,a,b,ms,opt){const f=$('#fly');if(!f||!a||!b||!ANIM||T.skip||document.hidden)return Promise.resolve();f.appendChild(node);const w=node.offsetWidth/2,h=node.offsetHeight/2,x0=a.left+a.width/2-w,y0=a.top+a.height/2-h,x1=b.left+b.width/2-w,y1=b.top+b.height/2-h;
  const up=(opt&&opt.arc)||40;const an=node.animate([{transform:`translate(${x0}px,${y0}px)`},{transform:`translate(${(x0+x1)/2}px,${Math.min(y0,y1)-up}px) scale(1.08)`,offset:.5},{transform:`translate(${x1}px,${y1}px)`}],{duration:ms*(UI.pace==='fast'?.6:1),delay:(opt&&opt.delay)||0,easing:'cubic-bezier(.3,.1,.2,1)',fill:'both'});
  return an.finished.then(()=>node.remove(),()=>node.remove())}
const mk=(c,h)=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;return e};
function fly(k,from,to,n){const a=box(from),b=box(to);const ps=[];for(let i=0;i<(n||0);i++)ps.push(glide(mk('tok','<i class="rx" data-r="'+k+'"></i>'),a,b,650,{delay:i*110}));return Promise.all(ps)}
function walk(pw,id){const to=box(plEl(id));return Promise.all(pw.map((p,i)=>{const from=box(document.querySelector(`#tray [data-pawn="${p}"]`));const q=pawnInfo(p);return q?glide(mk('wk',pawnSvg(q)),from,to,750,{delay:i*140,arc:60}):0}))}
function clearDice(){const f=$('#fly');if(f)f.querySelectorAll('.dice').forEach(e=>e.remove());T.dice=null}
const FACE={s:v=>v?['tick','It works']:['cross','It fails'],w:v=>v?['drop','Hurt']:['dot','Not hurt'],q:v=>v?['ask','Surprise']:['dot','No surprise']};
async function throwDice(d,id,only){const f=$('#fly'),r=box(plEl(id));if(!f||!r||!ANIM||T.skip)return;clearDice();T.dice=d;sfx('dice');
  const e=mk('dice',['s','w','q'].map(k=>`<span class="die" data-k="${k}">${DFACE('dot')}<small>&nbsp;</small></span>`).join(''));f.appendChild(e);const W=e.offsetWidth,H=e.offsetHeight;
  const S=box($('#say')),top=phone()&&S?box($('#mid')).top-H-4:r.bottom-H*.35;e.style.left=(phone()?(r.left+r.width/2>innerWidth/2?6:innerWidth-W-6):Math.max(6,Math.min(innerWidth-W-6,r.left+r.width/2-W/2)))+'px';e.style.top=Math.max(6,Math.min((S?S.top:innerHeight)-H-6,top))+'px';
  const names={s:'success',w:'wound',q:'adventure'},roll=[...e.children].filter(x=>!only||names[x.dataset.k]===only);
  const set=(x,face,w)=>{x.querySelector('svg').outerHTML=DFACE(face);x.querySelector('small').textContent=w||'\u00a0'};
  [...e.children].filter(x=>!roll.includes(x)).forEach(x=>set(x,...FACE[x.dataset.k](d[x.dataset.k])));
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!calm)roll.forEach((x,i)=>x.animate([{transform:`translate(${-60+i*20}px,-90px) rotate(${-300-i*60}deg)`},{transform:'translate(0,8px) rotate(20deg)',offset:.7},{transform:'none'}],{duration:850+i*70,easing:'cubic-bezier(.2,.7,.3,1)'}));
  const faces=['tick','cross','drop','dot','ask'];const t=calm?0:setInterval(()=>roll.forEach(x=>set(x,faces[Math.floor(performance.now()/90+x.dataset.k.charCodeAt(0))%5])),90);
  await new Promise(z=>setTimeout(z,calm?10:950));clearInterval(t);roll.forEach(x=>set(x,...FACE[x.dataset.k](d[x.dataset.k])));
  say({h:d.s?'It works':'It fails',t:`${d.w?'Somebody gets hurt':'Nobody is hurt'}${d.q?', and a surprise card comes.':'.'}`,c:d.s?'good':'bad'});await rest(1500,1)}
document.addEventListener('pointerdown',e=>{if(T.wake&&!e.target.closest('button,#sheet'))T.wake()},true);
