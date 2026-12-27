// Sensible trade at the Long Table. Easy answers many questions at random in rounds 1 and 2, and what to put on the table was one of them,
// so a rival gave away everything or asked for everything. Questions of the Long Table are always answered by judgement (Normal).
(function(g){const TB=g.TB;if(!TB||!TB.AI)return;
const KINDS=['table','tablePartner','give','want','deal','dealHand','promise','promiseLoc','promisePay','alliance','acquireX','allyWin','allyOk'];
const choose=TB.AI.choose;
TB.AI.choose=function(G,seat,level,opts){level=level||G.pl[seat].ai||'normal';if(level==='easy'&&G.q&&KINDS.includes(G.q.kind))level='normal';return choose.call(this,G,seat,level,opts)};
})(typeof globalThis!=="undefined"?globalThis:this);
