// ---------- hook registry: the expansion boxes plug into the rules here (exp.js, engine.js, ai.js call these; no box registered = no change) ----------
const HK={};
function on(name,fn){(HK[name]=HK[name]||[]).push(fn)}
function hkSum(name,...a){let t=0;for(const f of HK[name]||[])t+=f(...a)||0;return t}
function hkAny(name,...a){for(const f of HK[name]||[])if(f(...a))return true;return false}
function hkEach(name,...a){for(const f of HK[name]||[])f(...a)}
function hkFold(name,v,...a){for(const f of HK[name]||[])v=f(v,...a);return v}
function hkSeq(name,k,...a){const L=HK[name]||[];let i=0;const nx=()=>i<L.length?L[i++](...a,nx):k();return nx()}
const AMOD={},DMOD={},DAMOD={},ACTS={},HITFX={},BOMBFX={};
function once(s,key){return !!s.once&&s.once[key]===G.round}
function setOnce(s,key){(s.once=s.once||{})[key]=G.round}
