// ===================== the strip's captions as whole sentences, and words for places and Tactics =====================
// A strip line is at most 8 words. Cutting a long log line left broken sentences, so the known long lines are said in their own short words.
const TAC_SHORT={nob_t1:'their Supporters give 2 and stay',nob_t2:'one region is locked',nob_t3:'rival bids count 0',nob_t4:'rivals leave a Council',cln_t1:'they set the Clash order',cln_t2:'a card can Flank',cln_t3:'they take a road card',cln_t4:'cards come back to them',
  upr_t1:'their Heirs become Deadly',upr_t2:'a card can Retreat',upr_t3:'rivals must discard',upr_t4:'they swap hidden cards',gth_t1:'a lost card comes back',gth_t2:'they take a road card',gth_t3:'they swap two cards',gth_t4:'cards traded for Lore'};
// a word for what each place does, shown before claiming it
const PLACE_WORDS=['(Govern)','(Lore)','(Favour)','(big prize)','(redraw)','(cards)'];
function capWhole(it){try{const x=plain(String(it&&it.text||'')),m=it&&it.m||{};let a;
  const nm=s=>{G.pl.forEach((p,i)=>{for(const f of [DD.FNAME&&DD.FNAME[p.fac],p.name,shortName(i)])if(f&&s===f)s=sideName(i)});return s==='you'?'You':s};
  if(m.k==='tac'&&TAC_SHORT[m.id]){const d=TB.tacs(G,m.s).find(t=>t.id===m.id);if(d)return d.nm+': '+TAC_SHORT[m.id]+'.'}
  if((a=x.match(/^(.+?) and (.+?) are allied/)))return nm(a[1])+' and '+nm(a[2]).replace(/^You$/,'you')+' are now allies.';
  if((a=x.match(/^(.+?) and (.+?) close a trade/)))return nm(a[1])+' and '+nm(a[2]).replace(/^You$/,'you')+' make a trade.';
  if((a=x.match(/places? an Ally face-down next to (.+?)\./)))return (it.s===vs()?'You hide':'Hides')+' an Ally at '+a[1].replace(/^The /i,'')+'.';
  if((a=x.match(/^Order Track chosen by (.+?) \([^)]*\): (.+?)[,.]/)))return 'Turn order changed: '+(nm(a[2])==='You'?'you go':nm(a[2])+' goes')+' first.';
  if((a=x.match(/^(.+?)(?:'s|\u2019s)? ([^'\u2019]+?)(?: \([^)]*\))? (?:goes|moves) to the (Lost|Discard) Pile/))&&!/eliminat|under/i.test(x))return (a[1]==='Your'?'Your':nm(a[1])+'\u2019s')+' '+a[2]+' leaves for the '+a[3]+' Pile.';
}catch(e){}return null}
// the reason a card left a Clash, said before the result
function elimWhyLine(ev){try{const all=(ev.elims||[]).filter(x=>x.k==='elim'),e=all.find(x=>((x.ids[0]/100)|0)===vs())||all[0];if(!e)return '';const id=e.ids[0],s=(id/100)|0,who=(s===vs()?'Your ':sideName(s)+'\u2019s ')+TB.cardName(G,id),more=ev.elims.filter(x=>x.k==='elim').length-1,tail=more>0?' (+'+more+' more)':'';
  const by=e.by&&e.by[0]!=null&&e.by[0]!==id?TB.cardName(G,e.by[0]):'';
  const why={Deadly:(by||'A Deadly card')+' is Deadly',drawback:'a rival '+(/Heir joins/.test(e.t||'')?'Heir':'Follower')+' is there','Blast Charge':'Blast Charge hits it','Night Blades':'its own Night Blades'}[e.why]||'it was eliminated';
  return who+' leaves: '+why+tail+'.'}catch(x){return ''}}
