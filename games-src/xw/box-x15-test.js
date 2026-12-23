// x15 The brood, the parts for small ships. Run: node box-x15-test.js
require('./box-kit.js')('x15',{x15:1},function(){
  const cb=s=>{for(let i=0;i<5&&G.cur!==s.id;i++)performMove({act:'fire',w:'skip'})},has=(l,k)=>l.map(m=>m.k).includes(k);
  T('small ship numbers',()=>nums('x15',['talon/7/17/1/1','talon/6/15/1/1','talon/4/14/1/0','talon/3/14/1/0'],['C/2']));
  T('bruiser2',()=>{const s=mk(['ember'],['bruiser'],[R2,ME]);const a=hkSum('atkDice',s[1],s[0],{},{rg:2});s[0].dmg.push({c:'breach',up:false});return [[[0,1],[a,hkSum('atkDice',s[1],s[0],{},{rg:2})]]]});
  T('yearling: Talons in reach use its action talent',()=>{const f=at=>{const s=mk(['ember'],['yearling+u_allin','slate'],[FAR,ME,at]);return upT(s[2],'u_allin')&&freeActs(s[2],()=>true).length>freeActs(mk(['ember'],['slate'],[FAR,ME])[1],()=>true).length};return [[[true,false],[f(BY),f([850,860,270])]]]});
  T('snowbear: a facedown card past the shields',()=>{const f=r=>{const s=mk(['ember'],['snowbear'],[R2,ME]);fight();cb(s[1]);fire(s[1],s[0],r);roll('ee');dm('done');const q=key();ans('y');return [q,s[0].dmg.map(x=>x.up),s[0].sh]};return [[['snowbear',[false],2],f('cb')],[['snowbear',[],2],f('hb')]]});
  T('tagalong',()=>{const f=at=>{const s=mk(['ember'],['chaser','slate'],[FAR,ME,at]);s[2].focus=1;spendFocus(s[2],k);return s[1].focus};return [[[1,0],[f(BY),f([850,860,270])]]]});
  T('u_quarry: attack and defence against one enemy',()=>{const s=mk(['ember','cadet'],['kade+u_quarry'],[R2,[400,500,270],ME]);hkSeq('deployed',k,s[2]);const q=key();ans('s1');fight();cb(s[2]);fire(s[2],s[0],'fbb');const a=has(atkMods(),'hunt');am('hunt');const d=dice();const s2=mk(['ember','cadet'],['kade+u_quarry'],[R2,[400,500,270],ME]);s2[2].quarry='s1';fight();cb(s2[2]);fire(s2[2],s2[1],'fbb');return [['quarry',q],[true,a],['hbb',d],[false,has(atkMods(),'hunt')]]});
});
