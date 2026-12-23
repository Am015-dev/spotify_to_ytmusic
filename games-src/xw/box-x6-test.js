// x6 Old hands, the crew for small and large ships. Run: node box-x6-test.js
require('./box-kit.js')('x6',{x6:1},function(){
  const cb=s=>{for(let i=0;i<5&&G.cur!==s.id;i++)performMove({act:'fire',w:'skip'})},has=(l,k)=>l.map(m=>m.k).includes(k);
  T('small ship numbers',()=>nums('x6',[],['C/4','C/3','C/2','C/4']));
  T('u_sparks6',()=>{const f=(sh,q)=>{const s=mk(['juno+u_sparks6'],['slate'],[ME,FAR])[0];s.sh=sh;s.dmg.push({c:'breach',up:false});Q=[AF[q]];hkSeq('endPhase',k,s);return [s.sh,s.dmg[0].up]};return [[[1,true],f(0,'h')],[[1,false],f(0,'b')],[[1,false],f(1,'h')]]});
  T('u_protocol: a right guess is 1 more evade, once a round',()=>{const f=g=>{const s=mk(['juno+u_protocol'],['slate','drill'],[ME,R2,R1]);fight();cb(s[1]);fire(s[1],s[0],'hh');performMove({act:'amod',k:'done'});const q=key();Q=[DF.e,DF.e,DF.e];ans(g);return [q,cnt(G.atk.def,'evade'),!!once(s[0],'proto6')]};const n=(()=>{const s=mk(['juno'],['slate'],[ME,R2]);return defDice(s[1],s[0],true,2,false)})();return [[['guess',n+1,true],f(''+n)],[['guess',n,true],f('0')]]});
  T('u_gunhand',()=>{const s=mk(['ember'],['slate'],[ME,R2]);s[0].ups.push({id:'u_gunhand',gone:false});s[0].tl='s2';fight();cb(s[0]);fire(s[0],s[1],'ffb');am('gunhand');return [['hhb',dice()],[null,s[0].tl]]});
  T('u_general: red counts as white for friends, one round',()=>{const s=mk(['juno+u_general','cadet'],['slate'],[ME,BY,FAR]);const r=dialOf(s[1]).find(m=>m.c==='r');hkSeq('startActivation',k,s[0]);const q=key();ans('y');const a=exColor(s[1],r).c;G.round++;return [['general',q],['w',a],['r',exColor(s[1],r).c],[true,!!s[0].ups[0].gone]]});
});
