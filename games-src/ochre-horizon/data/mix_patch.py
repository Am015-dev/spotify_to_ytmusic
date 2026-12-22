# Post-edit (22 Dec): bring the pool to the published mix, counted card by card from a public card list: 112 automated, 59 active, 37 events,
# 35 cards with an action, average cost 12, tags as in targets.json. Every sentence is rendered from the ops, so text and effect cannot disagree.
import json,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'cards.json')
c=json.load(open(P,encoding='utf-8'));C={x['id']:x for x in c}
pay=lambda r,n:{"op":"lose","r":r,"n":n}
gain=lambda r,n:{"op":"gain","r":r,"n":n}
use=lambda n:{"op":"useres","n":n}
add=lambda n,to='self',kind=None:{k:v for k,v in {"op":"addres","n":n,"to":to,"kind":kind}.items() if v}
act=lambda cost,*do:{"cost":cost,"do":list(do)}
def new(i,name,cost,tags,flavor,**kw):   # an old filler or raid card becomes a lasting card
    for k in list(C[i]):
        if k!='id': del C[i][k]
    C[i].update(name=name,type='active',cost=cost,tags=tags,play=[],flavor=flavor,**kw)
new('p152','Ore Crusher Line',14,['building'],'It hums all night.',action=[act([pay('energy',4)],{"op":"oxy","n":1},gain('steel',2))])
new('p158','Ice Caravan',13,['space'],'Slow, cold and paid in advance.',action=[act([pay('mc',10)],{"op":"ocean","n":1})])
new('p182','Assay Desk',7,['earth'],'Bring samples. Bring coffee.',action=[act([pay('mc',2)],{"op":"draw","n":1})])
new('p208','Windlass Turbines',5,['power','building'],'Every gust on the payroll.',action=[act([pay('mc',7)],{"op":"prod","r":"energy","n":1})])
new('p169','Field Station Twelve',11,['science'],'Mud boots by the door.',action=[act([],add(1,'any','microbe')),act([pay('mc',3)],add(1,'any','animal'))])
new('p196','Evening Tram Company',14,['earth'],'Last stop: the dome lights.',action=[act([],{"op":"gainper","r":"mc","n":1,"per":"citiesAll"})])
new('p197','Window Moss Frames',11,['plant','microbe'],'Green on every sill.',res='microbe',action=[act([],add(1)),act([use(2)],{"op":"oxy","n":1})])
new('p203','Warm Spore Kettles',14,['microbe'],'A jar of hope with a lid.',res='microbe',action=[act([],add(1)),act([use(2)],{"op":"temp","n":1})])
new('p188','Newsreel Studio',8,['earth'],'Tonight: comets.',effect=[{"e":"onTag","tag":"event","do":[gain('mc',3)]}])
new('p195','Public Works Office',11,['building'],'Form 12, in triplicate.',effect=[{"e":"stdDisc","n":2}])
new('p190','Seed Lending Library',9,['plant'],'Return two for every one.',effect=[{"e":"onTag","tag":"plant","do":[gain('plant',2)]}])
KEEP={'p152','p158','p182','p208','p169','p196','p197','p203','p188','p195','p190'}
# price level: the published average is 12.05, ours was 14.25
for x in c:
    if x['id'] not in KEEP and x['cost']>6: x['cost']=max(5,round(x['cost']*(0.95 if x['cost']>=30 else 0.84)-(0 if x['cost']>=30 else 0.9)))
# raising the planet is never a bargain against the standard projects (14, 18, 23 credits): floor per step
for x in c:
    f=sum({'temp':9,'oxy':9,'ocean':10}.get(o['op'],0)*o.get('n',1) for o in x['play'])+sum(16 for o in x['play'] if o.get('t')=='greenery')
    if f and x['type']!='active': x['cost']=max(x['cost'],f+sum(2 for o in x['play'] if o['op'] in('gain','draw')))
for i in 'p012 p062 p064 p066 p067 p025 p138 p131 p133 p150 p181 p148 p082 p083 p081 p122 p185 p177'.split(): C[i]['cost']=max(1,C[i]['cost']-(1 if C[i]['cost']<7 else 2))
for i,k in {'p059':21,'p052':18,'p058':20,'p057':20,'p096':30,'p072':30,'p027':20,'p029':22,'p140':21,'p049':28,'p018':32,'p144':20,'p108':20,'p039':15,'p040':15,'p149':8,'p097':11,'p105':12,'p160':11,'p084':12,'p089':12,'p093':12,'p164':6,'p176':6,'p167':6,'p094':5,'p055':9,'p190':8,'p106':17,'p110':12,'p007':12,'p017':12}.items(): C[i]['cost']=k
# tags towards the published counts
def tag(plus,ids):
    for i in ids.split():
        i='p'+i; t=C[i]['tags']
        if plus[0]=='+' and plus[1:] not in t: t.append(plus[1:])
        if plus[0]=='-' and plus[1:] in t: t.remove(plus[1:])
tag('+building','006 008 011 077 082 083 104 122 129 131 143 046 075')
tag('-earth','002 010 055 058 061 068 147 153 183')
tag('-space','039 061 067 117')
tag('-plant','036 054 097 105 109 200')
tag('-jovian','004 102')
tag('+microbe','084 154 173')
tag('+space','004')
tag('-animal','090')
tag('+science','054 132')
tag('-science','133')
tag('+power','035')
C['p102']['effect'][0]['tag']='space'
# points: some lasting works are worth one, some quick fixes cost one
for i in 'p030 p073 p119 p124 p126 p127 p132 p136 p140 p133 p018 p027 p071 p087 p164 p175 p101 p137 p121'.split():
    if not C[i].get('vp'): C[i]['vp']=1
for i in 'p041 p048 p149 p040 p160 p094'.split(): C[i]['vp']=-1
# ---------- sentences ----------
RN={'mc':'credit','steel':'steel','ti':'titanium','plant':'plant','energy':'energy','heat':'heat'}
def res(n,r): return '%d %s%s'%(n,RN[r],'s' if n!=1 and r in('mc','plant') else '')
PER={'cities':'city of yours','citiesAll':'city in play','oceans':'ocean','greeneries':'greenery of yours','greeneriesAll':'greenery in play'}
def per(o):
    k=o['per'].split(':');d=o.get('div',1)
    if k[0]=='tag': return ('per %s tag you have'%k[1]) if d==1 else 'per %d %s tags you have'%(d,k[1])
    if k[0]=='tagAll': return 'per %s tag in play'%k[1]
    return 'per '+PER[o['per']]
TILE={'city':'a city','greenery':'a greenery','special':'a special tile'}
OFF={'offmap:m1':'Place a city on Lantern Moon Port, off the map.','offmap:m2':'Place a city on Far-Moon Habitat, off the map.','noctis':'Place a city on the Rift City Site.'}
WH={'volcanic':' on a volcano','isolated':' with no tile next to it','nextToOwn':' next to a tile of yours'}
def op(o,card):
    k=o['op'];n=o.get('n',0);r=o.get('r')
    if k=='prod': return ('%s%s production.'%('+' if n>0 else '-',res(abs(n),r).replace('credits','credit').replace('plants','plant')))
    if k=='gain': return 'Gain %s.'%res(n,r)
    if k=='lose': return 'Pay %s.'%res(n,r)
    if k=='rprod': return 'One player you choose loses %s production.'%res(n,r).replace('credits','credit').replace('plants','plant')
    if k=='rres': return 'Remove up to %s from another player.'%res(n,r)
    if k=='temp': return 'Raise the temperature %d step%s.'%(n,'' if n==1 else 's')
    if k=='oxy': return 'Raise oxygen %d step%s.'%(n,'' if n==1 else 's')
    if k=='ocean': return 'Place an ocean.' if n==1 else 'Place %d oceans.'%n
    if k=='tr': return '+%d rating.'%n
    if k=='tile': return OFF.get(o.get('where')) or 'Place %s%s.'%(TILE[o['t']],WH.get(o.get('where'),''))
    if k=='draw': return 'Draw %d %scard%s.'%(n,(o['tag']+' ') if o.get('tag') else '','' if n==1 else 's')
    if k=='addres':
        kind=o.get('kind') or card.get('res');s='%d %s%s'%(n,kind,'' if n==1 or kind=='science' else 's')
        return 'Add %s to %s.'%(s,'this card' if o['to']=='self' else 'any card of yours that holds them')
    if k=='gainper': return 'Gain %s %s.'%(res(n,r),per(o))
    if k=='prodper': return '+%s production %s.'%(res(n,r),per(o))
    raise SystemExit('no sentence for '+json.dumps(o))
ops=lambda l,card:' '.join(op(o,card) for o in l)
low=lambda s:s[0].lower()+s[1:]
def eff(e,card):
    k=e['e'];n=e.get('n')
    if k=='disc': return 'Your %scards cost %d less.'%((e['tag']+' ') if e.get('tag') else '',n)
    if k=='onTag': return 'Each time you play %s %s: %s'%('an' if e['tag'][0] in 'aeiou' else 'a',e['tag'] if e['tag']=='event' else e['tag']+' tag',low(ops(e['do'],card)))
    if k=='onTile': return 'Each time %s %s: %s'%('anyone places' if e.get('any') else 'you place',{'ocean':'an ocean'}.get(e['t'],'a '+e['t']),low(ops(e['do'],card)))
    if k=='steelVal': return 'Your steel is worth %d more.'%n
    if k=='tiVal': return 'Your titanium is worth %d more.'%n
    if k=='reqSlack': return 'Planet requirements may be %d steps off for you.'%n
    if k=='stdDisc': return 'The city project costs you %d less.'%n if e.get('which')=='city' else 'Standard projects cost you %d less.'%n
    if k=='greenCost': return 'A greenery costs you %d plants.'%n
    if k=='heatAsMc': return 'You may pay with heat, 1 credit each.'
    if k=='onPay': return 'Each time you play a card costing %d or more: %s'%(e['min'],low(ops(e['do'],card)))
    raise SystemExit('no sentence for '+k)
def cost(l,card): return ' and '.join('pay '+res(o['n'],o['r']) if o['op']=='lose' else 'take %d %s%s from here'%(o['n'],card['res'],'' if o['n']==1 or card['res']=='science' else 's') for o in l)
def one(a,card):
    s=' and '.join([op(a['do'][0],card).rstrip('.')]+[low(op(o,card)).rstrip('.') for o in a['do'][1:]])+'.'
    return (cost(a['cost'],card)+' to '+low(s).replace('+','get +',1) if a['cost'] else low(s)).rstrip('.')
def vp(card):
    v=card.get('vp')
    if not v: return ''
    if not isinstance(v,dict): return 'Costs you %d point at the end.'%-v if v<0 else 'Worth %d point%s.'%(v,'' if v==1 else 's')
    if v['per']=='res':
        k=card['res'];return '1 point per %s here.'%k if v.get('every',1)==1 else '1 point per %d %s here.'%(v['every'],k if k=='science' else k+'s')
    if v['per']=='adjOcean': return '1 point per ocean next to it.'
    if v['per']=='cityAdj': return '1 point per city next to it.'
    if v['per']=='tag': return '1 point per %s tag you have.'%v['tag']
    raise SystemExit('no vp sentence')
def sentence(x):
    t=[ops(x.get('play',[]),x)]+[eff(e,x) for e in x.get('effect',[])]
    if x.get('action'): t.append('Action: '+', or '.join(one(a,x) for a in x['action'])+'.')
    t.append(vp(x));s=' '.join(p for p in t if p)
    return s
if __name__=='__main__':
    for x in c: x['text']=sentence(x)
    json.dump(c,open(P,'w',encoding='utf-8'),indent=1,ensure_ascii=False)
    print('mix patched')
