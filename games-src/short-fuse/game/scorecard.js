// ===================== scorecard.js: the job and turn chip in the top bar, and the words of a hint (asked for with the bulb, clues.js) =====================
// the value of a crew wire that is already known (an info token or a visible value), else null
function scKnown(V,st,k){const S=V.stands.find(s=>s.i===st);const x=S&&S.slots[k];if(!x)return null;if(x.v!=null)return x.v;const t=x.tok&&x.tok.find(t=>t.t==='n');return t?t.v:null}
// the move behind the hint: a sure solo cut or gear as the crew adviser sees it; for a guess only what a careful person can read, not the best move
function scBest(V){if(V.seat<0||!V.legal||decider()!==V.seat||G.q)return null;const W=wwk(V);if(!W||!W.suggestion||!W.suggestion.m)return null;const m=W.suggestion.m;return {m:m.a==='dual'&&m.ks.length===1&&!m.tool&&!m.two&&!m.own&&factPick(V)||m}}
const scOrd=n=>n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th');
// ONE plain sentence from what is on screen (tokens, cut wires, the sort order). Never a number of odds.
function scHint(V,m){if(!m)return '';if(m.a==='solo')return `You hold every ${VN(m.v)} left: cut them alone, no risk.`;
  if(m.a==='eq')return `Play ${(EQUIP[m.id]||{}).n||'a gear card'} now: it helps more than a guess.`;
  if(m.a!=='dual')return 'Make the move the glow shows.';
  const ow=ownerOf(m.st),who=ow===V.seat?'Your':nm(ow)+"'s",k=m.ks[0],kn=scKnown(V,m.st,k);
  return kn!=null?`${who} token says ${VN(kn)}: do you hold one?`:`${who} ${scOrd(k+1)} wire: which of your numbers fits?`}   // never the number to say
// ---------- the job chip ----------
function scPaint(){const jc=document.getElementById('jobchip');if(!jc||!G||!UI.V)return;jc.hidden=!UI.started||!$('#start').hidden;if(UI.first){FG.bar(jc);return}const t=(G.mission>90?'Lesson':'Job '+G.mission)+(G.over?' \u00b7 Done':G.phase==='turn'?' \u00b7 Turn '+Math.max(1,G.turn||1):' \u00b7 Setup');if(jc.textContent!==t)jc.textContent=t}
(function(){const o=refresh;refresh=function(){o();try{if(G&&UI.started)scPaint()}catch(e){console.error(e)}}})();
