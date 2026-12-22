// ===================== scorecard.js: the job and turn chip in the top bar, and the words of a hint (asked for with the bulb, clues.js) =====================
// the value of a crew wire that is already known (an info token or a visible value), else null
function scKnown(V,st,k){const S=V.stands.find(s=>s.i===st);const x=S&&S.slots[k];if(!x)return null;if(x.v!=null)return x.v;const t=x.tok&&x.tok.find(t=>t.t==='n');return t?t.v:null}
// the best move now, for the hint
function scBest(V){if(V.seat<0||!V.legal||decider()!==V.seat||G.q)return null;const W=wwk(V);if(!W||!W.suggestion||!W.suggestion.m)return null;return {m:W.suggestion.m}}
const scOrd=n=>n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th');
// ONE plain sentence from what is on screen (tokens, cut wires, the sort order). Never a number of odds.
function scHint(V,m){if(!m)return '';if(m.a==='solo')return `You hold every ${VN(m.v)} left: cut them alone, no risk.`;
  if(m.a==='eq')return `Play ${(EQUIP[m.id]||{}).n||'a gear card'} now: it helps more than a guess.`;
  if(m.a!=='dual')return 'Make the move the glow shows.';
  const ow=ownerOf(m.st),who=ow===V.seat?'Your':nm(ow)+"'s",k=m.ks[0],kn=scKnown(V,m.st,k),v=VN(m.v);
  if(kn!=null)return `${who} token says ${VN(kn)}: say ${v} on that wire.`;
  const S=V.stands.find(x=>x.i===m.st);let nb=null;
  if(S)for(let d=1;d<S.slots.length&&!nb;d++)for(const j of [k-d,k+d]){if(j<0||j>=S.slots.length)continue;const kv=scKnown(V,m.st,j);if(kv!=null&&kv!=='R'&&kv!=='Y'){nb={v:kv,d,left:j<k};break}}
  if(nb)return `${ow===V.seat?'You':nm(ow)} showed a ${VN(nb.v)} ${nb.d===1?'right next to':'near'} it: ${who.toLowerCase()==='your'?'your':who} ${scOrd(k+1)} wire is likely a ${v}.`;
  return `Wires run low to high: ${who.toLowerCase()==='your'?'your':who} ${scOrd(k+1)} wire is likely a ${v}.`}
// ---------- the job chip ----------
function scPaint(){const jc=document.getElementById('jobchip');if(!jc||!G||!UI.V)return;jc.hidden=!UI.started;const t=(G.mission>90?'Lesson':'Job '+G.mission)+(G.over?' \u00b7 Done':G.phase==='turn'?' \u00b7 Turn '+Math.max(1,G.turn||1):' \u00b7 Setup');if(jc.textContent!==t)jc.textContent=t}
(function(){const o=refresh;refresh=function(){o();try{if(G&&UI.started)scPaint()}catch(e){console.error(e)}}})();
