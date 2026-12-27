// ---------- hook registry: the expansion boxes plug into the rules here (exp.js, engine.js, ai.js call these; no box registered = no change) ----------
const HK={};
// the width of the mat follows the battle; huge ships move after everybody else (the rest of an epic battle is in huge.js)
// a mission may bring its own table, size [feet along the player edges, feet between them]: the longer side always lies from left to right
const FEET={3:MAT,4:1219,5:1524,6:2*MAT},bigShips=()=>!!G&&(G.epic||!!(MX()&&MX().huge)),msTurn=()=>{const M=MX();return !!(M&&M.size&&M.size[1]>3)};
function syncMat(){const M=MX();MATX=G&&G.epic?2*MAT:M&&M.tables?2*MAT+SEAMW:M&&M.size?FEET[Math.max(...M.size)]:MAT;SEAM=M&&M.tables?[MAT,MAT+SEAMW]:null;if(bigShips())for(const s of G.ships)if(s.huge&&!s.aft&&!s.body)showBody(s)}
const hugeLast=l=>bigShips()?l.filter(s=>!s.huge).concat(l.filter(s=>s.huge&&!s.aft)):l;
// ---- the sides of a battle: two, or three in a mission that asks for it (MSN[k].facs has three entries). G.ord = the order of play of three sides
const SIDES=()=>G.fac.map((f,k)=>k),iRank=s=>G.ord?G.ord.indexOf(s.side):s.side===G.init?0:1;
// "the opponent" of a side when a rule needs one player: with three sides the next one in the order of play that still flies
function rivalOf(k){if(G.fac.length<3)return 1-k;const i=G.ord.indexOf(k),l=[1,2].map(n=>G.ord[(i+n)%3]);return l.find(o=>G.ships.some(s=>s.side===o&&s.alive))??l[0]}
// the faction of a pilot, and of a ship: a mission with mix:1 puts ships of several factions under one command
const facP=p=>{const P=PILOTS[p],f=P.fac!=null?P.fac:SHIPS[P.ship].fac;return f!=null?f:P.ship==='lancer'?0:1},facOf=s=>MX()&&MX().mix?facP(s.pilot):G.fac[s.side];
function on(name,fn){(HK[name]=HK[name]||[]).push(fn)}
function hkSum(name,...a){let t=0;for(const f of HK[name]||[])t+=f(...a)||0;return t}
function hkAny(name,...a){for(const f of HK[name]||[])if(f(...a))return true;return false}
function hkEach(name,...a){for(const f of HK[name]||[])f(...a)}
function hkFold(name,v,...a){for(const f of HK[name]||[])v=f(v,...a);return v}
function hkSeq(name,k,...a){const L=HK[name]||[];let i=0;const nx=()=>i<L.length?L[i++](...a,nx):k();return nx()}
// actions a stressed ship may still take: on('stressOK',s=>[actions]); full freedom is 'actStress'
on('actStress',s=>HK.stressOK&&HK.stressOK.some(f=>f(s).length)?'some':false);
on('actList',(l,s)=>{if(!s.stress||s.token||pilotHas(s,'tamsin')||HK.actStress.some(f=>f(s)===true))return l;const ok=(HK.stressOK||[]).flatMap(f=>f(s));return ok.length?l.filter(a=>ok.includes(a.a)):l});
// rule pages of a box: BOXPAGES.push((mv,pic,H)=>[pages]), taken in by rules.js; the words of a token on a ship: TOKW.push(s=>text or '')
const BOXPAGES=[],TOKW=[],TOKWORD=s=>TOKW.map(f=>f(s)).filter(Boolean);
// rerolls of a box: ARER / DRER[k]=(A,s,d)=>({max,pool}) for attack and defence dice
const ARER={},DRER={};
const AMOD={},DMOD={},DAMOD={},ACTS={},HITFX={},BOMBFX={};
function once(s,key){return !!s.once&&s.once[key]===G.round}
function setOnce(s,key){(s.once=s.once||{})[key]=G.round}
// "you may": a person is asked, the computer follows ai; go() does it (and goes on itself), k() goes on without it
function may(s,key,title,text,yes,no,ai,go,k){if(isHuman(s.side))return ask(s.side,key,title,text,[{k:'y',l:yes},{k:'n',l:no}],a=>a==='y'?go():k());return ai?go():k()}
// condition cards lie beside a ship until they say they go: t.conds=[{k,by}]. Each kind is in play once
const CONDN={};function giveCond(t,k,by,x){for(const s of G.ships)if(s.conds)s.conds=s.conds.filter(c=>c.k!==k);(t.conds=t.conds||[]).push(Object.assign({k,by},x||{}));mark('cond:'+k);lg(t.side,`${sname(t)} gets the condition ${CONDN[k].n}.`)}
const hasCond=(t,k)=>(t.conds||[]).find(c=>c.k===k),dropCond=(t,k)=>{t.conds=(t.conds||[]).filter(c=>c.k!==k)};TOKW.push(s=>s.conds&&s.conds.length?s.conds.map(c=>CONDN[c.k].n).join(', ')+': '+s.conds.map(c=>CONDN[c.k].t).join(' '):'');
// friends in reach of a card of s; some pilots reach further
const nearF=(s,r)=>friendsOf(s).filter(o=>within(o,s,r)||hkAny('longArm',s)&&within(o,s,3));
// what the computer looks at before it uses a card: enemies it could shoot now, and whether anybody could shoot it
const shotsNow=s=>enemiesOf(s).filter(e=>{const r=arcReach(s,B(s),e,B(e),s.arc);return r&&rangeOf(r.d)<=3}),inDanger=s=>enemiesOf(s).some(e=>threatTo(e,e,s,s)>0);
const inFront=(s,o)=>!!arcReach(s,B(s),o,B(o),'F');
// the printed missions of the boxes (mission-kit.js): MX = the one being played, msStep = its rules for one step of the round; without such a mission nothing happens
const MSN={},MX=()=>G&&G.ms?MSN[G.ms.k]||null:null;
function msStep(name,ph,k){const M=MX();if(!M||!M[name])return k();M[name](()=>{if(checkWin()){refresh();return}G.phase=ph;k()})}
