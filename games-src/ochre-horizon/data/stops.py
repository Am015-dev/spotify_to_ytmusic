# The 14 stops of the journey -> campaign.json. python3 stops.py. slip = how many credits a rival may misjudge a move by, on Easy, Medium, Hard (measured: game/campsim.js, JOURNEY.md)
import json,os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','campaign.json')
D=json.load(open(F,encoding='utf-8')); C=[]
AT=lambda t,o,s:dict(temp=t,oxy=o,oceans=s)
def stop(i,act,title,foe,line,new,after,game,slip,at=None,also=None,boss=False,plans=(),goal='Win the game.',stars=(),unlock=None,**k):
    s=dict(game=game,n=game.get('players',2)); s.update({a:b for a,b in dict(at=at,plans=list(plans),**k).items() if b})
    st=dict(line=line,new=new,after=after)
    if also: st['also']=also
    C.append(dict(id=i,act=act,title=title,boss=boss,stop=st,opponent=dict(name=D['cast'][foe]['name'],cast=foe,personality=line,aiLevel='normal',slip=slip),setup=s,twist=None,
        goal=dict(type='win',value=None,text=goal),hints=act==1,stars=[dict(text='Win',test=dict(k='won'))]+[dict(text=t,test=dict(k=a,op='>=',v=v)) for t,a,v in stars],easier=dict(maxStars=2,setup={},twist=None,text='The rivals make more mistakes.'),unlock=[]))
G3=('Plant 3 greeneries','green',3); BY=lambda n:('Win by %d'%n,'margin',n)
HALF='The planet is already half done, for everybody.'
stop('c1',1,'Wet Earth','marek','He flies cargo. He is always late.','A short game: everybody starts with 1 production of each kind.','The earth round the tree is still wet.',dict(players=2,basic=True),[170,137,80],AT(-6,8,5),HALF,stars=[G3,BY(8)])
stop('c2',1,'Sixty Percent','ildi','She measures everything twice and guesses the rest.','All 208 cards, and nobody starts with production.','The tree is real. That is now a hundred percent.',dict(players=2),[165,130,78],AT(-12,6,4),HALF,stars=[('Claim 2 goals','goals',2),BY(8)])
stop('c3',1,'The Rings in the Wood','ildi','She plays science first and hides her good cards.','You take one card of four and pass the rest on.','Forty rings. But the first ship landed three years ago.',dict(players=2,draft=True),[155,115,68],AT(-18,4,3),'Some of the work is done, for everybody.',boss=True,plans=['lab'],stars=[('Play 15 cards','cards',15),BY(10)])
stop('c4',2,'Alone in the Dust','bucket','A storm. No rivals, only you and the clock.','You play alone, against the clock.','One wheel track, from our tank to the tree.',dict(players=1),[0,0,0],AT(-6,8,6),None,goal='Finish the planet in time.',gens=[15,14,13],stars=[G3,('Finish a generation early','spare',1)])
stop('c5',2,'Six Cups','marek','He knows this side of the planet. He does not say why.','Another map, with its own goals and prizes.','A table, six cups and a very small chair.',dict(players=2,x2='a'),[145,110,60],AT(-20,3,2),'A little is done, for everybody.',plans=['sky'],stars=[G3,BY(10)])
stop('c6',2,'A Bucket Plays Cards','bucket','It turns over a card and does what the card says.','This rival has no hand and pays nothing. Its cards move its tracks.','Fourteen litres go into it. Exactly fourteen.',dict(players=1,x11='gentle'),[0,0,0],AT(-20,3,2),'A little is done, for everybody.',lead=[-6,2,4],stars=[G3,BY(10)])
stop('c7',2,'The Lady from Greyline','vesna','She builds in steel and stone and never looks down.','Three at the table.','She has bought the valley. The last ocean goes there.',dict(players=3),[160,118,88],AT(-18,4,3),'Some of the work is done, for everybody.',boss=True,plans=['works','lab'],stars=[G3,BY(6)])
stop('c8',3,'Two Presents','ildi','She unwraps presents along the edges.','Head starts: two gifts before the first turn.','The order is forty years old. A child wrote it.',dict(players=2,x4=True),[105,58,35],AT(-22,2,1),'A little is done, for everybody.',plans=['heat'],stars=[('Claim 2 goals','goals',2),BY(10)])
stop('c9',3,'The Yellow Neighbour','ildi','She always wanted a second planet, to compare.','Zohra, the sister planet, wants air too.','From up there you can see the old streets.',dict(players=2,x3=True),[125,78,48],AT(-22,2,1),'A little is done, for everybody.',plans=['green'],stars=[G3,BY(10)])
stop('c10',3,'What Marek Carried','marek','He knows every moon and every excuse.','Outposts, ships and trade.','He flew them all away. In one night.',dict(players=2,x5=True),[95,55,38],AT(-22,2,1),'A little is done, for everybody.',plans=['sky'],stars=[('Play 20 cards','cards',20),BY(10)])
stop('c11',3,'Show of Hands','vesna','She counts votes before anybody has voted.','The council: six parties, news and influence.','She signs. Her V looks like a bird.',dict(players=2,x6=True),[112,78,50],AT(-22,2,1),'A little is done, for everybody.',boss=True,plans=['towns'],stars=[('Claim 2 goals','goals',2),BY(8)])
stop('c12',4,'Everybody Brings Something','ildi','She brought a list of what everybody brought.','73 new projects, and goals and prizes drawn from a box.','The very small chair fits nobody. Except one.',dict(players=2,x1=True,x10=True),[90,56,32],AT(-24,2,1),'A little is done, for everybody.',stars=[G3,BY(10)])
stop('c13',4,'Three Shovels','marek','He is on time. It frightens everybody.','A cold map with thin ice, and three at the table.','A dry ring round the tree. Now let the sea come.',dict(players=3,x8='d'),[122,88,45],AT(-20,3,2),'A little is done, for everybody.',plans=['sky','lab'],stars=[G3,BY(6)])
stop('c14',4,'The Last Ocean','vesna','She came down herself. In white shoes.','Nobody builds on the tree. A tile beside it brings 2 plants.','She came back.',dict(players=2,x9='f',draft=True),[70,46,16],AT(-22,2,1),'A little is done, for everybody.',boss=True,plans=['towns'],tree='s4_4',stars=[('Plant 4 greeneries','green',4),BY(10)])
D['chapters']=C
json.dump(D,open(F,'w',encoding='utf-8'),indent=1,ensure_ascii=False); print(len(C),'stops')
