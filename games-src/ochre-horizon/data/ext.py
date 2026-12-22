# The cards of the extra boxes (x4, x2, ... in EXPANSION-RULES.md). Function and numbers are the published ones, names, words and pictures are ours.
# Same building blocks and sentences as deck.py. python3 ext.py writes ext.json: {box: {cards, corps, openers}}. The check is compare-ext.js.
# pic: the scene of the picture (light|main things|more), see game/src/pics.js.
import json,os
from deck import *
EXT={};NOW=[None]
def box(k): NOW[0]=k; EXT[k]=dict(cards=[],corps=[],openers=[])
def put(to,i,**k):
    c={a:b for a,b in dict(id=i,x=NOW[0],**k).items() if b or a in('play','tags','cost')}; EXT[NOW[0]][to].append(c)
def ca(kind,i,name,cost,tags,play=(),**k): put('cards',i,name=name,type=kind,cost=cost,tags=[TAG[x] for x in tags],play=list(play),**k)
def op_(i,name,tags,play=(),**k): put('openers',i,name=name,type='opener',cost=0,tags=[TAG[x] for x in tags],play=list(play),**k)
def co(i,name,tags,mc,flavor,**k): put('corps',i,name=name,tags=[TAG[x] for x in tags],mc=mc,flavor=flavor,**k)
def FIND(n,tag): return dict(op='find',n=n,tag=tag)       # turn cards until n with that tag are found, drop the others
def O_(k,**f): return dict(op=k,**f)
def Z(n=1): return O_('sister',n=n)
def TO(n,kind=None,tag=None,other=0): return {a:b for a,b in dict(op='addres',n=n,to='any',kind=kind,tag=tag,other=other,mine=1).items() if b}   # on a card that takes it; other: not this one
def RQ(*l):                                              # several requirements at once
    o={}
    for d in l:
        for k,v in d.items(): o.setdefault(k,{}).update(v) if isinstance(v,dict) else o.__setitem__(k,v)
    return o
def ZQ(lo=None,hi=None): return dict(sister=dict(min=lo) if lo is not None else dict(max=hi))
TRIO=TG(Zohra=1,earth=1,jovian=1); FL='floater'

# ---------- x4: head start ----------
box('x4')
ca('auto','h01','Blueprint Copy Shop',7,'b',[DRAW(1)],vp=1,pic='room|papers@0,1.3|stall@34,.6')
ca('auto','h02','Brick Press Yard',10,'b',[P('steel',1)],vp=1,pic='dusk|crates@-6,1.1|kiln@34,.7')
ca('auto','h03','Quiet Side Radio Town',12,'es',[P('mc',4)],req=TG(earth=2),pic='space|moon@0,2.2,-8|dish@-10,.7,26;domes@24,.6,26')
ca('event','h04','Old Bones Expedition',9,'c',[DRAW(2)],req=O(hi=4),vp=1,pic='dusk|canyon@0,1|drill@-20,.6;lens@28,.7')
ca('auto','h05','Any Desk Institute',4,'x',pic='day|hall@0,1.1|flags@0,1,18')
ca('auto','h06','Ember Rim Burrow',15,'bt',[P('energy',-1),P('mc',2),TILE('city','volcanicAny')],pic='night|volcano@-12,1.2|domes@28,.7')
ca('active','h07','Nitrogen Crumbs',2,'m',req=T(hi=-20),res='microbe',effect=[EFF('pays',tag='plant',n=2)],action=[ACT([],ADD(1))],pic='ice|cells@-8,1.1|sprout@32,.8')
co('hf1','Gantry and Daughters','b',44,'We build it, then we ask what it is.',start=[P('mc',3)],effect=[DISC(2,'building')],pic='dusk|crane@0,1.1|crates@-36,.6')
co('hf2','Longline Relay','se',38,'We heard that. We hear everything.',start=[P('ti',1),DRAW(1)],effect=[ONTAG('earth',DRAW(1))],pic='space|sat@10,.9,30|globe@-32,.8,20')
co('hf3','Patchwork Union','',47,'Mend the weakest seam first.',action=[ACT([L('mc',4)],O_('lowprod',n=1))],pic='day|net@0,1|people@0,.7')
co('hf4','Juniper Fund','e',37,'Small seeds, long patience.',first=[O_('openers',n=3)],effect=[DISC(2,'science')],pic='green|sprout@-14,1.3|coins@26,.9')
co('hf5','Goodname House','e',48,'A good name is worth more than ore.',first=[O_('freeprize')],effect=[EFF('onVP',do=[G('mc',3)])],pic='room|statue@0,1.2|flags@0,1,20')
op_('o01','Rich Uncle on the Line','e',[P('mc',4),G('mc',3)],pic='room|phone@-12,1.2|coins@28,1')
op_('o02','Glass Walls Everywhere','p',[P('plant',2),P('mc',-1)],pic='green|greenhouse@0,1.2|')
op_('o03','First Pipe to the Shore','w',[OC(),P('energy',2),L('mc',3)],pic='sea|pump@0,1.2|')
op_('o04','Warm Cellar','b',[P('steel',1),P('heat',2),G('heat',2)],pic='room|kettle@-14,1|cask@24,.9')
op_('o05','Garden Shaft','bt',[P('plant',1),TILE('city')],pic='night|domes@0,1.1|sprout@0,.8')
op_('o06','Living Cupboard','m',[P('energy',1),P('plant',1),G('plant',2)],pic='room|shelf@0,1.2|cells@28,.6')
op_('o07','Wall of Batteries','w',[P('energy',3)],pic='night|battery@0,1.4|')
op_('o08','Tents at the Landing','bt',[P('mc',2),TILE('city')],pic='dusk|tents@0,1.2|rocket@38,.6')
op_('o09','Red Sand Foundry Loan','b',[P('steel',2),G('steel',4)],pic='dusk|anvil@0,1.4|')
op_('o10','Handshake at Home','e',[TR(3),DRAW(1)],pic='day|hands@0,1.2|flags@0,1,20')
op_('o11','Shared Kitchen Farm','pb',[P('mc',2),P('plant',1)],pic='green|rows@0,1.1|kettle@30,.6')
op_('o12','Borrowed Fortune','e',[P('mc',6),L('mc',6)],pic='night|bank@0,1.2|')
op_('o13','Sea of Signatures','',[G('mc',21)],pic='room|stamp@-14,1.1|papers@28,.9')
op_('o14','Moss on Every Boot','',[P('plant',1),TR(1),G('mc',5)],pic='green|moss@0,1.3|')
op_('o15','Breathing Rock Plant','b',[OXY(2),G('steel',5)],pic='teal|vents@-12,1.1|fan@28,.8')
op_('o16','Spare Reactor','w',[P('energy',2),G('steel',4)],pic='night|reactor@0,1.2|')
op_('o17','Three Full Holds','',[G('ti',3),G('steel',8),G('plant',3)],pic='space|shuttle@0,1.1,24|crates@0,.7')
op_('o18','Two Springs','',[OC(2)],pic='sea|geyser@-24,.9|geyser@24,1.1')
op_('o19','Night Shift Lab','c',[P('plant',1),DRAW(3)],pic='night|tubes@0,1.3|')
op_('o20','Dozer Pool','b',[P('energy',1),P('steel',1),G('mc',6)],pic='dusk|truck@0,1.3|')
op_('o21','Ring Watchers','jc',[P('ti',1),DRAW(1)],pic='space|ringed@16,1.2,30|telescope@-24,.9')
op_('o22','Warm Ditch','b',[P('heat',2),OC()],pic='dusk|wave@0,1.1|vents@30,.6')
op_('o23','Sun, Moss and Pipes','',[P('plant',1),P('energy',1),P('heat',1),P('mc',-1)],pic='green|panels@0,1.1|moss@30,.5')
op_('o24','Far Yard Lease','j',[P('ti',2),L('mc',5)],pic='space|giant@20,1,30|port@-20,.8')
op_('o25','One Big Stone','',[TEMP(3),L('mc',5)],pic='space|comet@0,1.4,14|')
op_('o26','A Bit of Everything','',[P('mc',1),P('steel',1),P('ti',1)],pic='dusk|cart@-20,1|coins@24,1')
op_('o27','Quick Money','',[G('mc',30),P('mc',-2)],pic='room|coins@0,1.6|')
op_('o28','Hot Spring Rights','b',[P('heat',3),G('heat',3)],pic='dusk|geyser@0,1.3|')
op_('o29','Split Boulder','',[TEMP(1),G('ti',4),G('steel',4)],pic='dusk|meteors@0,1|crater@0,.9')
op_('o30','Loaded Tug','s',[P('ti',1),G('ti',4)],pic='space|shuttle@-8,1.2,24|')
op_('o31','Hangar Keys','',[G('ti',6),FIND(2,'space')],pic='night|port@0,1.2|lock@34,.6')
op_('o32','Notebook of Plans','x',[P('mc',1),DRAW(3)],pic='room|book@0,1.4|')
op_('o33','Odd Benefactor','',[O_('playhand',disc=25)],pic='room|curtain@0,1.1|')
op_('o34','Seed Vault Team','pm',[P('plant',1),O_('playhand',slack=99)],pic='ice|egg@0,1.1|seeds@30,.8')
op_('o35','First Lawn','p',[TILE('greenery'),FIND(2,'plant')],pic='green|grass@0,1.2|flag@30,.7')

# ---------- x3: the sister planet ----------
box('x3')
ca('active','a01','High Cloud Bazaar',11,'z',res=FL,action=[ACT([],TO(1,FL)),ACT([USE(1)],DRAW(1))],vp=1,pic='teal|stall@0,1.1,14|cloud@0,1')
ca('event','a02','Hot Air Parade',7,'',[GP('mc',1,'citiesAll')],req=dict(floaters=5),vp=1,pic='day|bags@0,1.2,12|flags@0,1')
ca('event','a03','Parachute Drop Upstairs',13,'z',[Z(),TO(3,FL,'Zohra')],pic='teal|chute@0,1.2,16|cloud@0,1')
ca('auto','a04','Lowland Listening Lab',10,'zc',[DRAW(2)],req=TG(science=3),vp=2,pic='room|radio@-10,1.1|flask@34,.8')
ca('auto','a05','Borrowed Winds',22,'js',[CH([TEMP(2)],[Z(2)]),TO(2,FL)],req=TG(science=3),vp=1,pic='space|giant@24,1,30|wind@0,1,10')
ca('event','a06','Stone for the Neighbour',11,'s',[Z(),O_('rres',r='mc',n=4,tag='Zohra')],pic='space|comet@-10,1.1,16|globe@36,.7,24')
ca('auto','a07','Acid Proof Tailors',8,'z',[P('mc',2),TO(1,None,'Zohra')],pic='teal|mask@0,1.3|')
ca('auto','a08','Morning Spire',15,'st',[P('energy',-1),P('ti',1),TILE('city','offmap:v1')],req=TG(science=4),vp=3,pic='space|spindle@0,1,24|telescope@30,.6')
ca('active','a09','Mirror Kites',11,'zws',res=FL,action=[ACT([],ADD(1)),ACT([USE(1)],P('energy',1))],pic='teal|mirror@0,1,20|cloud@0,.9')
ca('active','a10','Ferry Balloons',11,'z',res=FL,effect=[EFF('pays',tag='Zohra',n=3)],action=[ACT([],TO(1,FL,None,1))],pic='teal|bags@0,1.1,16|port@0,.7')
ca('active','a11','Cloud Sieve Fleet',21,'z',[ADD(3)],res=FL,action=[ACT([],ADD(1)),ACT([USE(2)],Z())],pic='teal|bags@-14,1,18|fan@28,.8,10')
ca('active','a12','Acid Loving Specks',3,'zm',req=TG(science=2),res='microbe',action=[ACT([],TO(1,'microbe'))],vp=RES(3),pic='teal|cells@0,1.3|')
ca('active','a13','Paper Lantern Probes',5,'z',req=TG(science=2),res=FL,action=[ACT([L('mc',2)],TO(1,FL))],vp=RES(2),pic='night|lanterns@0,1.2,14|')
ca('active','a14','Glass Rain Exporters',8,'z',res=FL,action=[ACT([L('mc',2)],ADD(1)),ACT([USE(2)],Z())],pic='teal|crates@-14,.9|rain@0,1.1')
ca('auto','a15','Orchid Cellars',14,'zp',[P('energy',-1),P('mc',2),CH([TO(2,'microbe','Zohra',1)],[TO(2,'animal','Zohra',1)])],req=ZQ(10),vp=2,pic='green|greenhouse@0,1.1|flowers@32,.7')
ca('event','a16','Turn the Wind Around',23,'zs',[Z(),P('heat',3)],pic='storm|wind@0,1.3,8|mill@28,.8')
ca('auto','a17','The Long Sunshade',27,'zs',[Z(3)],pic='space|globe@0,1.6,20|curtain@0,.6,40')
ca('auto','a18','Embassy Quarter',20,'tb',[P('energy',-2),PP('mc',1,'tags:Zohra,earth'),TILE('city')],pic='dusk|bank@-16,.9|flags@0,1,20;tower@34,.7')
ca('event','a19','Gift from the Giant',11,'s',[Z(),O_('addper',n=1,per='tag:jovian',kind=FL,tag='Zohra')],pic='space|giant@-26,.8,34|bags@24,.8,16')
ca('auto','a20','Slow Orbit Lab',17,'jc',[dict(op='iftags',tag='Zohra',n=3,then=[DRAW(3)],other=[DRAW(1)])],vp=2,pic='space|ringed@20,.9,34|atom@-22,.8,24')
ca('auto','a21','Heavy Lift Suits',5,'z',[P('ti',1)],req=ZQ(8),pic='teal|people@0,1.1|crane@34,.6')
ca('active','a22','Spray Rockets',12,'z',res=FL,action=[ACT([L('ti',1)],ADD(2)),ACT([USE(2)],Z())],pic='teal|rocket@0,1|cloud@0,1,8')
ca('active','a23','Kite Tenants',4,'z',res=FL,action=[ACT([],ADD(1)),ACT([USE(1)],P('mc',1))],pic='day|bags@-16,.8,20|coins@24,.9')
ca('auto','a24','White Dust Metropolis',21,'ste',[PP('mc',1,'tag:earth'),TILE('city','offmap:v2')],vp=2,pic='space|moon@0,2.3,-12|skyline@0,.8,22')
ca('auto','a25','Lighter Than Trouble',8,'',req=TRIO,vp=2,pic='day|chute@0,1.2,12|wind@0,1.1')
ca('active','a26','Furnace Street',18,'zt',[P('energy',-1),TILE('city','offmap:v3')],req=ZQ(12),action=[ACT([],TO(1,None,'Zohra',1))],vp=3,pic='dusk|kiln@-22,.9|skyline@18,.8;smoke@0,.5,30')
ca('auto','a27','Three World Smelter',5,'b',[P('steel',2)],req=TRIO,pic='dusk|ladle@0,1.2|globe@38,.4,40')
ca('auto','a28','Sprinkler Towers',7,'z',[Z()],req=ZQ(10),pic='teal|tower@-14,.9|rain@0,1.1')
ca('auto','a29','Wind Wall Agreement',11,'b',[TR(2)],req=TRIO,pic='storm|hands@0,1|net@0,.7,26')
ca('auto','a30','Giant Lens Array',26,'zs',[Z(2),P('heat',2)],pic='space|lens@-10,1.3|rays@20,1')
ca('active','a31','Leftover Boulders Club',6,'s',req=ZQ(hi=14),res='asteroid',action=[ACT([L('mc',6,pay='ti')],ADD(1)),ACT([USE(1)],Z())],pic='space|meteors@0,1.1,10|net@-24,.5,10')
ca('auto','a32','Two Harbour Line',7,'ze',[P('mc',3)],req=TG(Zohra=1,earth=1),pic='sea|port@-18,.9|shuttle@22,.8,26')
ca('auto','a33','Festival of Neighbours',7,'',[DRAW(2)],req=TRIO,vp=1,pic='night|fireworks@0,1.1|people@0,.7')
ca('event','a34','Turning Stone',16,'s',[Z(2)],req=ZQ(hi=10),pic='space|comet@0,1.3,14|wheel@-34,.4,20')
ca('auto','a35','Everybody Reads Along',9,'ec',[O_('drop',n=1),DRAW(3),O_('rdraw',n=1)],vp=1,pic='room|book@-16,1.1|people@24,.8')
ca('active','a36','Cloudtop Harbour',22,'zt',[P('mc',2),TILE('city','offmap:v4')],req=TG(science=2),res=FL,action=[ACT([],TO(2,FL,'Zohra'))],vp=RES(3),pic='teal|domes@0,1,16|cloud@0,1.2')
ca('active','a37','Drifting Aviary',12,'za',[O_('spend',n=1,kind=FL)],req=ZQ(12),res='animal',action=[ACT([],ADD(1))],vp=RES1,pic='teal|birds@0,1.2|cloud@0,1')
ca('active','a38','Brimstone Broth',6,'zm',req=ZQ(6),res='microbe',action=[ACT([],ADD(1)),ACT([],O_('cashres',r='mc',n=3))],pic='dusk|kettle@0,1.2|cells@34,.6')
ca('auto','a39','Exporters of Sour Rain',21,'zs',[Z(),PP('mc',1,'tag:Zohra')],pic='teal|cask@-18,1|shuttle@20,.7,24')
ca('auto','a40','Letter of Trust',8,'e',[P('mc',4)],req=dict(tr=25),pic='room|stamp@-14,1.1|paper@28,1')
ca('active','a41','Heat Proof Yeast',9,'zm',req=ZQ(6),res='microbe',action=[ACT([],TO(1,'microbe','Zohra')),ACT([USE(2)],Z())],pic='dusk|cells@-10,1.1|flask@32,.8')
ca('auto','a42','Neighbourhood Council',4,'zz',[P('mc',2)],req=TG(Zohra=2),pic='room|table@0,1.1|')
ca('active','a43','Clever Little Beasts',15,'zac',req=ZQ(18),res='animal',effect=[ONTAG('science',ADD(1),self=True)],vp=RES1,pic='green|hare@-10,1.1|book@32,.7')
ca('active','a44','Yellow Rain Beetles',5,'zm',req=ZQ(12),res='microbe',action=[ACT([],ADD(1))],vp=RES(2),pic='teal|moth@0,1|rain@0,1')
ca('auto','a45','Sunless Ferns',13,'zp',[Z(),CH([TO(1,'microbe','Zohra',1)],[TO(1,'animal','Zohra',1)])],req=ZQ(16),vp=1,pic='teal|fern@0,1.3|')
ca('active','a46','Water Splitters',7,'z',req=ZQ(10),action=[ACT([P('energy',-1)],Z())],pic='night|tubes@-10,1.1|bolt@32,.6,10')
ca('auto','a47','Seedling Exchange',20,'zp',[Z(),P('plant',1),TO(2,'microbe',None,1)],pic='green|seeds@-14,1.1|trays@26,.7')
ca('active','a48','Bridge in the Sky',9,'zs',effect=[DISC(2,'Zohra')],vp=1,pic='space|spindle@0,.9,30|port@0,.6')
ca('event','a49','Pebble for the Neighbour',9,'s',[Z()],pic='space|meteors@0,1,10|globe@-34,.5,18')
co('af1','Morning Garden Society','zp',47,'One more degree of kindness.',start=[P('plant',1)],effect=[EFF('onStep',do=[G('mc',2)])],pic='green|flowers@0,1.2|')
co('af2','Lofty Post','z',42,'Everything we own is in the air.',first=[O_('find',n=2,icon=FL)],res=FL,action=[ACT([],TO(1,FL))],vp=RES(3),pic='teal|bags@0,1.1,16|paper@34,.7')
co('af3','Doublecast Works','b',35,'The first one is always for you.',start=[P('steel',1)],effect=[EFF('prodGain')],pic='dusk|anvil@-14,1|cart@28,.8')
co('af4','Evening Light Company','z',50,'We book early.',first=[O_('find',n=3,tag='Zohra')],effect=[EFF('sisterSlack',n=2)],pic='dusk|lamp@-20,1|globe@20,1,24')
co('af5','Echo Cultures','m',48,'Again, please.',action=[ACT([],O_('again'))],pic='teal|cells@-16,1|wheel@26,.6')

if __name__=='__main__':
    seen={}
    for k,b in EXT.items():
        for l in b.values():
            for c in l:
                c['text']=sentence(c) or 'No effect of its own.'
                assert c['id'] not in seen,c['id']; seen[c['id']]=1
    names=[c['name'].lower() for b in EXT.values() for l in b.values() for c in l]+[c['name'].lower() for c in list(CARDS.values())+CORPS]
    assert len(names)==len(set(names)),[n for n in names if names.count(n)>1]
    json.dump(EXT,open(os.path.join(D,'ext.json'),'w',encoding='utf-8'),indent=1,ensure_ascii=False)
    print('; '.join('%s: %d cards, %d companies, %d openers'%(k,len(b['cards']),len(b['corps']),len(b['openers'])) for k,b in EXT.items()))
