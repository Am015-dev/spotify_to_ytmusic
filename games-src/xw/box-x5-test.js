// x5 Supply line, the parts for small ships: numbers and one test per pilot and card. Run: node box-x5-test.js
require('./box-kit.js')('x5',{x5:1},function(){
  const cb=s=>{for(let i=0;i<5&&G.cur!==s.id;i++)performMove({act:'fire',w:'skip'})},has=(l,k)=>l.map(m=>m.k).includes(k);
  T('small ship numbers',()=>nums('x5',['lancer/8/29/1/3','lancer/7/26/1/3','lancer/5/25/1/2','lancer/3/23/1/2'],['Tp/2','M/2','M/1','M/1','M/3']));
  T('tamsen',()=>{const s=mk(['tamsen'],['slate'],[ME,R2]);s[1].focus=1;s[1].tl='s1';fight();cb(s[0]);fire(s[0],s[1],'bbb');roll('b');dm('done');const q=key();ans('lock');return [['tamsen',q],[[1,null],[s[1].focus,s[1].tl]]]});
  T('corin',()=>{const f=(a,d)=>{const s=mk(['corin'],['slate'],[ME,FAR])[0];Q=[AF[d]];addStress(s);flushStress(k);const q=key();if(d==='h')Q=[AF.h];ans(a);return [q,s.stress,s.dmg.length,s.sh]};return [[['corin',0,1,2],f('y','h')],[['corin',0,0,2],f('y','c')],[['corin',1,0,2],f('n','b')]]});
  T('ollick: getting and spending a lock',()=>{const s=mk(['ollick'],['slate'],[ME,R2]);s[0].stress=2;acquireLock(s[0],s[1],k);const a=s[0].stress;fight();cb(s[0]);fire(s[0],s[1],'bbb');am('tl');ans('t0');ans('ok');return [[1,a],[0,s[0].stress]]});
  T('venn: locks the attacker',()=>{const s=mk(['oswin'],['slate'],[ME,R2]);fight();cb(s[1]);fire(s[1],s[0],'bb');const q=key();ans('y');return [['venn',q],['s2',s[0].tl]]});
  T('u_flech: hull 4 or less, hit or miss',()=>{const f=p=>{const s=mk(['tamsen+u_flech'],[p],[ME,R2]);s[0].tl='s2';fight();cb(s[0]);fire(s[0],s[1],'bbb','U0');roll('b');dm('done');return [s[1].stress,!!s[0].ups[0].gone]};return [[[1,true],f('slate')],[[0,true],f('kade')]]});
  T('u_glare5',()=>{const f=at=>{const s=mk(['tamsen+u_glare5'],['slate'],[ME,at]);fight();cb(s[0]);fire(s[0],s[1],'bbb');const q=key();if(q)ans('y');return [q,s[0].stress,s[1].stress]};return [[['glare',1,1],f(R2)]]});
  T('u_tutor: a talent slot, skill 3 and up, none yet',()=>[[[true,false,false],['ollick','cadet','tamsen'].map(p=>upgradesFor(p,{x5:1}).includes('u_tutor'))],[true,upgradesFor('ollick',{x5:1}).includes('u_juke')]]);
  T('u_sponge: down to 2 hits',()=>{const s=mk(['tamsen+u_sponge'],['slate'],[ME,R1]);fight();cb(s[1]);fire(s[1],s[0],'hhh');roll('b');dm('done');const q=key();ans('y');return [['sponge',q],[[0,1,0],[s[0].sh,s[0].stress,s[0].dmg.length]]]});
  T('u_mender',()=>{const s=mk(['tamsen+u_mender'],['slate'],[ME,FAR])[0];s.sh=1;s.focus=1;hkSeq('lateCombat',k,s);const q=key();ans('y');return [['mender',q],[[2,0],[s.sh,s.focus]]]});
});
