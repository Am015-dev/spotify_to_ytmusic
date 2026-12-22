// ===================== scorecard.js: the job and turn chip in the top bar, and the one-line hint =====================
// #pv: ONE strip under the status line, only on your turn: with the bulb on, a plain-sentence hint from the visible clues; on job 1, how to
//      read the info tokens. Never numbers or odds on wires and no move grades: the deduction is the game.
if(UI.hints===undefined)UI.hints=lsGet('sf_hints',0)===1;
const hintsOn=()=>!!(UI.coach||UI.hints);
const SC={pvh:''};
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
// ---------- the panel ----------
function scEnsure(){const tb=document.getElementById('tb');if(!tb||document.getElementById('pv'))return;const pv=document.createElement('div');pv.id='pv';pv.setAttribute('role','status');pv.setAttribute('data-help','');tb.insertBefore(pv,document.getElementById('felt'))}
function scPaint(){const pv=document.getElementById('pv'),jc=document.getElementById('jobchip');if(!pv||!G||!UI.V)return;const V=UI.V;
  const show=UI.started&&!UI.brief&&!UI.tut&&!G.over;
  if(jc){jc.hidden=!UI.started;const t='Job '+G.mission+(G.phase==='turn'?' \u00b7 Turn '+Math.max(1,G.turn||1):' \u00b7 Setup');if(jc.textContent!==t)jc.textContent=t}
  let ph='';const myTurn=show&&!document.getElementById('coach')&&!UI.sel&&V.legal&&decider()===V.seat&&!G.q&&G.phase==='turn';
  if(myTurn){const b=UI.hints?scBest(V):null;
    if(b&&b.m)ph=`<b>Hint</b> ${esc(scHint(V,b.m))} <button type="button" class="wsd" data-wsd>Show me</button>`;
    else if(G.mission===1&&!UI.camp)ph='<b>Read the tokens:</b> a token shows a wire\'s number, and wires run <b>low to high</b>.'}
  const h0=pv.hidden?0:pv.offsetHeight;pv.hidden=!ph;if(ph!==SC.pvh){SC.pvh=ph;pv.innerHTML=ph}
  if((pv.hidden?0:pv.offsetHeight)!==h0&&!SC.relay){SC.relay=1;try{layoutTable()}catch(e){}SC.relay=0}}   // the hint took or gave back table height: size the stands again
(function(){const o=refresh;refresh=function(){o();try{if(!G||!UI.started)return;scEnsure();scPaint()}catch(e){console.error(e)}}})();

// ---------- modes: HINTS is the bulb in the top bar (off by default); every "why" opens on tap only ----------
function scBulb(){const b=document.getElementById('bulbbtn');if(!b)return;b.classList.toggle('hon',!!UI.hints);b.setAttribute('aria-pressed',UI.hints?'true':'false');const t=UI.hints?'Hints are on (tap to turn off)':'Hints are off (tap to turn on)';b.title=t;b.setAttribute('aria-label',t)}
document.addEventListener('click',e=>{const w=e.target.closest&&e.target.closest('[data-wsd]');if(w){e.preventDefault();e.stopPropagation();SC.adv=true;const b=document.getElementById('bulbbtn');if(b)b.click();return}
  const bb=e.target.closest&&e.target.closest('#bulbbtn');if(bb){if(SC.adv){SC.adv=false;return}e.stopImmediatePropagation();e.preventDefault();UI.hints=!UI.hints;lsSet('sf_hints',UI.hints?1:0);SC.pvh='';scBulb();try{refresh()}catch(x){}return}},true);
setTimeout(scBulb,0);setInterval(scBulb,1500);
