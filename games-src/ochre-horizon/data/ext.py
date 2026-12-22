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
