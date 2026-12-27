// x11 Raiding party, the parts for small ships. Run: node box-x11-test.js
require('./box-kit.js')('x11',{x11:1},function(){
  const cb=s=>{for(let i=0;i<5&&G.cur!==s.id;i++)performMove({act:'fire',w:'skip'})},has=(l,k)=>l.map(m=>m.k).includes(k);
  T('small ship numbers',()=>nums('x11',['talonx/8/28/1/2','talonx/6/26/1/2','talonx/5/25/1/2','talonx/3/23/1/1'],['Ti/0','Sy/5','C/8']));
  T('steed: speed 1 up or down, never 0',()=>{const f=(sp,a)=>{const s=mk(['ember'],['steed'],[FAR,ME])[1];let o;exReveal(s,dialOf(s).find(m=>m.t==='B'&&m.s===sp),m=>{o=m});const q=key(),n=G.q.opts.length;ans(a);return [q,n,o.s,o.t]};return [[['steed',3,3,'B'],f(2,'1')],[['steed',2,3,'B'],f(3,'-')]]});
  T('kress',()=>{const f=p=>{const s=mk(['ember'],[p],[ME,R1]);return shotDice(s[0],weaponsFor(s[0])[0],weaponsFor(s[0])[0].targets[0],s[1]).atk};return [[[3,4],[f('kress'),f('marrow')]]]});
  T('marrow',()=>{const f=at=>{const s=mk(['ember'],['marrow'],[ME,at]);start();const q=key();if(q)ans('s1');return [q,s[1].tl]};return [[['marrow','s1'],f(R1)],[[null,null],f(R2)]]});
  T('bray2',()=>{const s=mk(['ember'],['bray'],[ME,FAR]);s[1].tl='s1';s[0].dmg.push({c:'breach',up:false});hkSeq('lateCombat',k,s[1]);const q=key();ans('y');return [['bray2',q],[[true,null],[s[0].dmg[0].up,s[1].tl]]]});
  T('t_prime: system cards cost 4 less',()=>[[28+0+1,pilotCost({p:'steed',u:['t_prime','u_atc']})],[28,pilotCost({p:'steed',u:['t_prime','u_track']})],[true,upgradesFor('steed',{w1:1,w2:1,w3:1,x11:1}).includes('u_track')]]);
  T('u_atc: a crit, then no lock',()=>{const s=mk(['ember'],['steed+t_prime+u_atc'],[R2,ME]);s[1].tl='s1';fight();cb(s[1]);fire(s[1],s[0],'bb');const a=[has(atkMods(),'atc'),has(atkMods(),'tl')];am('atc');return [[[true,true],a],['bbc',dice()],[false,has(atkMods(),'tl')]]});
  T('u_sovereign: one rolled die turns to a crit and stays',()=>{const s=mk(['ember'],['kade+u_sovereign','slate'],[R2,FAR,ME]);fight();cb(s[2]);fire(s[2],s[0],'bb');const a=has(atkMods(),'sov');am('sov');return [[[true,true,true],[a,/c/.test(dice()),G.atk.rr.includes(true)]],[[false,true],[has(atkMods(),'sov'),!!once(s[1],'sov')]]]});
});
