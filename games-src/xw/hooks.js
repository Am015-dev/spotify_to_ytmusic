// ---------- hook registry: the expansion boxes plug into the rules here (exp.js, engine.js, ai.js call these; no box registered = no change) ----------
const HK={};
function on(name,fn){(HK[name]=HK[name]||[]).push(fn)}
function hkSum(name,...a){let t=0;for(const f of HK[name]||[])t+=f(...a)||0;return t}
function hkAny(name,...a){for(const f of HK[name]||[])if(f(...a))return true;return false}
function hkEach(name,...a){for(const f of HK[name]||[])f(...a)}
function hkFold(name,v,...a){for(const f of HK[name]||[])v=f(v,...a);return v}
function hkSeq(name,k,...a){const L=HK[name]||[];let i=0;const nx=()=>i<L.length?L[i++](...a,nx):k();return nx()}
// rule pages of a box: BOXPAGES.push((mv,pic,H)=>[pages]), taken in by rules.js; the words of a token on a ship: TOKW.push(s=>text or '')
const BOXPAGES=[],TOKW=[],TOKWORD=s=>TOKW.map(f=>f(s)).filter(Boolean);
// rerolls of a box: ARER / DRER[k]=(A,s,d)=>({max,pool}) for attack and defence dice
const ARER={},DRER={};
const AMOD={},DMOD={},DAMOD={},ACTS={},HITFX={},BOMBFX={};
function once(s,key){return !!s.once&&s.once[key]===G.round}
function setOnce(s,key){(s.once=s.once||{})[key]=G.round}
// "you may": a person is asked, the computer follows ai; go() does it (and goes on itself), k() goes on without it
function may(s,key,title,text,yes,no,ai,go,k){if(isHuman(s.side))return ask(s.side,key,title,text,[{k:'y',l:yes},{k:'n',l:no}],a=>a==='y'?go():k());return ai?go():k()}
// what the computer looks at before it uses a card: enemies it could shoot now, and whether anybody could shoot it
const shotsNow=s=>enemiesOf(s).filter(e=>{const r=arcReach(s,B(s),e,B(e),s.arc);return r&&rangeOf(r.d)<=3}),inDanger=s=>enemiesOf(s).some(e=>threatTo(e,e,s,s)>0);
const inFront=(s,o)=>!!arcReach(s,B(s),o,B(o),'F');
