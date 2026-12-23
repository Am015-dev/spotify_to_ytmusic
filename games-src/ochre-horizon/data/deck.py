# The deck: 208 project cards and 13 companies with the published function (price, tags, requirement, effect, points); names, words and
# pictures are ours. The picture belongs to the id (game/src/pics.js). Every sentence is rendered from the effect data, so they cannot disagree.
# python3 deck.py writes cards.json and corps.json. The check against the published numbers is compare.js.
import json,os
D=os.path.dirname(os.path.abspath(__file__))
# ---------- building blocks ----------
def P(r,n,**k): return dict(op='prod',r=r,n=n,**k)
def G(r,n): return dict(op='gain',r=r,n=n)
def L(r,n,**k): return dict(op='lose',r=r,n=n,**k)
def RP(r,n): return dict(op='rprod',r=r,n=n)          # any player loses production
def RR(r,n): return dict(op='rres',r=r,n=n)           # another player loses up to n
def STEAL(r,n): return dict(op='steal',r=r,n=n)
def PP(r,n,per,div=None): return {k:v for k,v in dict(op='prodper',r=r,n=n,per=per,div=div).items() if v}
def GP(r,n,per,div=None): return {k:v for k,v in dict(op='gainper',r=r,n=n,per=per,div=div).items() if v}
def TEMP(n=1): return dict(op='temp',n=n)
def OXY(n=1): return dict(op='oxy',n=n)
def OC(n=1,**k): return dict(op='ocean',n=n,**k)
def TR(n=1): return dict(op='tr',n=n)
def TILE(t,where=None,**k): return {a:b for a,b in dict(op='tile',t=t,where=where,**k).items() if b}
def DRAW(n): return dict(op='draw',n=n)
def LOOK(n,keep=1,pay=0): return dict(op='look',n=n,keep=keep,pay=pay)   # see n cards, keep some (pay: buying them at that price), drop the rest
def ADD(n=1): return dict(op='addres',n=n,to='self')
def ANY(n,kind): return dict(op='addres',n=n,to='any',kind=kind)
def USE(n): return dict(op='useres',n=n)
def TAKE(kind): return dict(op='take',kind=kind,n=1)  # from any card, onto this one
def CH(*o): return dict(op='choose',opts=[list(x) for x in o])
def ACT(cost,*do,**k): return dict(cost=cost,do=list(do),**k)
def DISC(n,tag=None): return {k:v for k,v in dict(e='disc',n=n,tag=tag).items() if v}
def ONTAG(tag,*do,**k): return dict(e='onTag',tag=tag,do=list(do),**k)     # self: the card's own tags count too; event: only events with that tag
def ONTILE(t,*do,**k): return dict(e='onTile',t=t,do=list(do),**k)         # any: whoever places it; planet: not the cities off the map
def EFF(e,**k): return dict(e=e,**k)
def T(lo=None,hi=None): return dict(temp=dict(min=lo) if lo is not None else dict(max=hi))
def O(lo=None,hi=None): return dict(oxy=dict(min=lo) if lo is not None else dict(max=hi))
def S(lo=None,hi=None): return dict(ocean=dict(min=lo) if lo is not None else dict(max=hi))
def TG(**k): return dict(tags=k)
RES1=dict(per='res'); RES=lambda every:dict(per='res',every=every); JOV=dict(per='tag',tag='jovian')
TAG=dict(b='building',s='space',c='science',w='power',e='earth',j='jovian',p='plant',m='microbe',a='animal',t='city',x='wild',z='Zohra')
CARDS={}
def card(kind,num,name,cost,tags,play=(),**k):
    i='p%03d'%num; assert i not in CARDS,i; assert k.keys()<={'req','vp','effect','action','res','safe'},k
    CARDS[i]={a:b for a,b in dict(id=i,name=name,type=kind,cost=cost,tags=[TAG[x] for x in tags],play=list(play),**k).items() if b or a in('play','tags','cost')}
def auto(*a,**k): card('auto',*a,**k)
def last(*a,**k): card('active',*a,**k)
def event(*a,**k): card('event',*a,**k)
# ---------- projects ----------
auto(77,'Ringside Cadet School',8,'jb',req=O(hi=5),vp=2)
auto(63,'Belt Raider Company',13,'j',[RP('ti',1),P('ti',1)],req=dict(prod=dict(ti=1)),vp=1)
auto(28,'Vent Stack',13,'wb',[P('energy',1),TEMP()])
auto(141,'Rain Calling Station',11,'',[P('mc',-1),RP('heat',1),P('plant',2)],req=S(3))
auto(49,'Grand Shore City',26,'tb',[P('energy',-2),P('mc',5),TILE('city')],req=S(4),vp=dict(per='adjOcean'))
auto(42,'Deepstair Settlement',18,'tb',[P('energy',-2),P('steel',2),TILE('city')])
auto(46,'Caldera Dome',24,'tb',[P('energy',-1),P('mc',3),G('plant',3),TILE('city')],req=O(hi=7),vp=1)
auto(129,'Rift City Charter',18,'tb',[P('energy',-1),P('mc',3),TILE('city','noctis')])
auto(78,'Gas Bag Fleet',28,'js',[P('heat',2),P('plant',2)],req=O(2),vp=2)
auto(43,'Moonshadow Colony',25,'st',[P('ti',1),TILE('city','offmap:m1')],vp=3)
auto(35,'Soot on the Ice Cap',15,'',[P('mc',-2),P('heat',3),OC()])
auto(47,'Ridge Arboretum',16,'pb',[P('mc',2),G('plant',3),ANY(1,'animal')],req=T(-12),vp=1)
auto(41,'Hab Ring Ochre-1',16,'tb',[P('energy',-1),P('mc',3),TILE('city')],req=O(hi=9))
auto(81,'Moonside Power Beam',13,'ew',[P('mc',-2),P('heat',2),P('energy',2)])
auto(16,'Cobalt Trawler',30,'js',[P('ti',2)],vp=2)
auto(21,'Greens Canteen',12,'b',[P('plant',-1),P('mc',4)],vp=1)
auto(98,'Ice Mold Cultures',6,'m',[P('plant',1)],req=T(hi=-18))
auto(142,'Kiln of the Long Dusk',6,'b',[P('energy',-1),P('heat',3)])
auto(198,'Quiet Cairn Reserve',9,'cb',[P('mc',1),TILE('special','isolated')],req=O(hi=4),vp=1)
auto(26,'Thermal Pile',10,'wb',[P('mc',-2),P('energy',3)])
auto(157,'Storm Battery',8,'w',[P('energy',1),P('mc',1)],req=TG(science=3),vp=1)
auto(89,'Green Water Basins',10,'p',[G('plant',1),P('plant',2)],req=S(5))
auto(200,'Rock Crust Nursery',9,'p',[P('plant',1)])
auto(74,'Far Moon Hotel',12,'js',[PP('mc',1,'tag:earth')],vp=1)
auto(45,'Long Valley Lake',18,'',[OC(2)],req=T(0),vp=2)
auto(37,'Kelp Curtain Farm',17,'p',[P('mc',2),P('plant',3),G('plant',2)],req=S(6),vp=1)
auto(12,'Basalt Haulers',4,'b',[P('steel',1)])
auto(7,'Belt Rock Gantry',15,'js',[P('ti',1)],vp=1)
auto(76,'Storm Skimmer',32,'jsw',[P('heat',3),P('energy',3)],req=TG(jovian=1),vp=1)
auto(86,'Reedcutter Grove',12,'p',[TILE('greenery','ocean')],req=T(4),vp=1)
auto(87,'Hardwood Stands',13,'p',[P('plant',3),G('plant',1)],req=T(-4),vp=1)
auto(204,'Cliff Rail Partners',6,'',[RP('steel',1),P('steel',1)],req=dict(prod=dict(steel=1)))
auto(184,'Claim Edge Quarry',4,'b',[TILE('special','bonusOwn',mine=1)])
auto(8,'Open Pit Licence',9,'b',[TILE('special','bonus',mine=1)])
auto(183,'Girder Yard',6,'b',[P('energy',-1),P('steel',2)])
auto(95,'Stargazer Patrons',6,'e',[P('mc',2)])
auto(117,'Star Breeze Array',11,'csw',[P('energy',1),G('ti',2)])
auto(80,'Aurora Town',20,'jst',[TILE('city','offmap:m2')],vp=JOV)
auto(79,'Moon Quarry Camp',24,'js',[P('mc',3)],vp=2)
auto(39,'Wide Sky Mirror',17,'ws',[P('energy',3)])
auto(72,'Edge of the Sun Relay',6,'cs',vp=1)
auto(2,'Dune Bazaar',16,'b',[P('energy',-1),P('mc',4),TILE('special')],vp=dict(per='cityAdj'))
auto(10,'Second Shift Machines',9,'c',[dict(op='copyprod')])
auto(88,'Dewfield Commons',11,'p',[P('plant',1),G('plant',3)],req=T(-16))
auto(101,'Cinder Bloom Beds',6,'p',[P('plant',1),G('plant',1)],req=T(-14))
auto(189,'Bottle Fuel Brigade',7,'wb',[P('mc',-1),P('energy',2)])
auto(68,'Notebook Exchange',11,'cc',[DRAW(2)],vp=1)
auto(23,'Mending Clinic',12,'c',[P('mc',2)],req=TG(science=3),vp=2)
auto(75,'Fire Moon Harvester',41,'js',[P('ti',2),P('mc',2)],vp=JOV)
auto(24,'Fern Terraces',10,'p',[P('plant',2),G('plant',2)],req=T(-10))
auto(22,'Greenbelt Nursery',6,'pb',[GP('plant',1,'citiesAll')])
auto(62,'No Entry Valley',10,'e',[TILE('special'),TEMP(2)],vp=-2)
auto(44,'Warm Lagoon Lodge',13,'b',[P('heat',-2),P('mc',3)],vp=2)
auto(17,'Traffic Toll Buoys',12,'s',[PP('mc',1,'tagOthers:space')])
auto(159,'Loud Little Pumps',1,'wb',[P('mc',-1),P('energy',1)])
auto(96,'Crater Rim Pylons',18,'w',[PP('energy',1,'tag:power')])
auto(65,'Contract Buyout',10,'e',[P('mc',3)])
auto(188,'Newsreel Vault',8,'e',[GP('mc',1,'events')])
auto(131,'Boomtown Under Open Sky',23,'tb',[P('energy',-1),P('mc',4),G('plant',2),TILE('city')],req=O(12),vp=1)
auto(179,'Frost Field Panels',11,'wb',[P('energy',1)],vp=1)
auto(36,'Light Face Masks',11,'c',req=O(7),vp=2)
auto(20,'Painted Leaf Spindle',12,'c',[CH([P('plant',1)],[P('energy',2)])])
auto(34,'Crater Lake Fill',15,'b',[OC(1,where='land')],req=T(-6),vp=1)
auto(29,'Magma Tap',11,'wb',[P('energy',2)])
auto(202,'Broad Field Allotments',16,'p',[P('mc',2),P('plant',2),G('plant',2)],req=T(4),vp=2)
auto(194,'Tight Door Frames',2,'',req=S(hi=3),vp=1)
auto(195,'Street Between Towns',10,'tb',[P('energy',-1),P('mc',2),TILE('city','twoCities')])
auto(84,'Moss Carpet Works',4,'p',[L('plant',1),P('plant',1)],req=S(3))
auto(73,'Midnight Signal Thieves',3,'',[P('energy',-1),RP('mc',2),P('mc',2)],vp=-1)
auto(137,'Warm Smoke Works',11,'b',[P('energy',-1),P('heat',4)])
auto(193,'Balloon Post',13,'',[PP('mc',1,'citiesPlanet')],req=O(5),vp=1)
auto(19,'Busy Soil Trays',8,'m',[PP('plant',1,'tag:microbe',2)],req=O(4))
auto(136,'Bolt Forge Reactor',14,'cwb',[P('energy',3)],req=TG(power=2))
auto(114,'Canopy Glider Woods',11,'pma',req=TG(plant=1,microbe=1,animal=1),vp=3)
auto(38,'Basin Flood Gates',12,'wb',[P('energy',2)],req=S(4),vp=1)
auto(9,'Quiet Money Company',8,'e',[PP('mc',1,'tag:earth')])
auto(186,'Whole Hill Dig',25,'b',[P('energy',-2),P('steel',2),P('ti',1),OXY(2)])
auto(130,'Swell Turbine Office',8,'w',[P('energy',1)],req=S(3),vp=1)
auto(82,'Corner Substation',4,'wb',[P('energy',1)])
auto(191,'Bottomless Vent Shaft',20,'b',[P('heat',4),TILE('special','ocean')])
auto(14,'Bright Ore Sleds',7,'b',[P('ti',1)])
auto(83,'Fault Line Dynamo',18,'wb',[P('energy',3)],req=TG(science=2),vp=1)
auto(197,'Hungry Moss Frames',8,'p',[L('plant',2),P('plant',2)],req=S(3))
auto(110,'Pollen Moth Hatchery',9,'m',[PP('plant',1,'tag:plant')],req=O(6))
auto(128,'Heat Exchange Desk',2,'',[dict(op='swap',what='prod',r='heat',to='mc')])
auto(71,'Tailored Cold Germs',16,'cm',[P('plant',2)],req=T(hi=-14))
auto(138,'Slag Eating Cultures',12,'mb',[P('energy',1),P('steel',1)])
auto(93,'First Grey Terraces',7,'p',[P('plant',1)],req=T(-24))
auto(6,'Shared Meter Club',5,'w',[P('energy',1),RP('energy',1)],req=TG(power=2))
auto(120,'Pocket Forges',3,'',[P('heat',1)])
auto(166,'Aurora Engine Row',20,'b',[P('energy',-4),P('plant',2),TR(3)])
auto(208,'Windlass Turbines',6,'wb',[P('energy',1)],req=O(7),vp=1)
auto(91,'Snowline Croft',16,'p',[P('plant',1),P('mc',2),G('plant',1)],req=T(-6),vp=2)
auto(56,'Shield Cathedral',5,'b',[P('energy',-2),P('plant',1),TR(1)])
auto(40,'Sheltered Orchard Basin',23,'pb',[P('mc',2),TILE('greenery','ocean')])
auto(67,'Eyes in Orbit',10,'s',[PP('mc',1,'tag:space')])
auto(154,'Rift Shade Gardens',10,'pb',[P('mc',1),G('plant',2)],req=T(-20),vp=1)
auto(192,'Warm Air Nets',6,'wb',[RP('heat',2),P('energy',1)],vp=-1)
auto(127,'Black Earth Cooperative',9,'b',[P('energy',-1),P('plant',1)],vp=1)
auto(18,'Rocket Fuel Foundry',6,'b',[P('energy',-1),P('ti',1),P('mc',1)])
auto(199,'Company Fort',11,'tb',[P('energy',-1),P('mc',3),TILE('city')],vp=-2)
auto(132,'Timber Burner Rebate',4,'wb',[RP('plant',1),P('energy',2)],req=O(6),vp=-1)
auto(185,'Sunshade Tailors',6,'',[P('mc',1)],req=dict(citiesAll=2),vp=1)
auto(175,'Dim the Lanterns',15,'w',[PP('energy',1,'citiesAll')])
auto(54,'Picnic Grove',15,'p',[TILE('greenery')],req=TG(science=2))
auto(70,'Library Moon',9,'cs',[DRAW(1)],vp=1)
auto(134,'Second World Gala',33,'js',[dict(op='trper',n=1,per='tag:jovian')],vp=2)
auto(50,'Arrivals Monument',31,'es',[P('mc',5)],vp=dict(per='citiesAll',every=3))
auto(181,'Borrowed Current',3,'w',[P('energy',1),RP('energy',1)],vp=-1)
auto(31,'Ring of Sun Lenses',35,'s',[P('heat',7)])
auto(116,'Glow Salt Refinery',8,'b',[P('energy',-1),TR(2)])
auto(190,'Remedy Cabinet',13,'cb',[PP('mc',1,'tag:building',2)],vp=1)
# ---------- lasting cards ----------
last(169,'Field Station Twelve',3,'c',req=O(hi=6),res='science',vp=dict(per='found',n=3),action=[ACT([L('mc',1)],dict(op='reveal',tag='microbe',do=[ADD()]))])
last(121,"Tinkerers' Credit Line",9,'c',action=[ACT([],LOOK(1,1,3))])
last(196,'Evening Tram Company',13,'b',action=[ACT([L('energy',1)],GP('mc',1,'citiesPlanet'))])
last(33,'Ice Moon Harpoon',25,'js',vp=JOV,action=[ACT([L('mc',12,pay='ti')],OC())])
last(48,'Sky Rope Spindle',27,'sb',[P('ti',1)],vp=2,action=[ACT([L('steel',1)],G('mc',5))])
last(115,'Lab Glass Row',11,'cb',action=[ACT([L('energy',1)],DRAW(1))])
last(27,'Girdle Coil',11,'b',action=[ACT([P('energy',-1)],TR(1))])
last(57,'Sunrise Observatory',18,'ctb',[TILE('city','isolated')],effect=[DISC(1)])
last(105,'Ice Edge Algae Rafts',12,'p',[G('plant',1)],req=T(hi=-12),effect=[ONTILE('ocean',G('plant',2),any=True)])
last(113,'Pack Hunters of Rim Basin',14,'a',req=O(11),res='animal',vp=RES1,action=[ACT([],TAKE('animal'))])
last(144,'High Relay Hall',10,'s',vp=1,effect=[DISC(2,'space')])
last(118,'Escort Wing Dock',12,'s',res='fighter',vp=RES1,action=[ACT([L('ti',1)],ADD())])
last(153,'Heat Lamp Flyby School',7,'s',effect=[ONTAG('space',G('mc',3),G('heat',3),event=True)])
last(103,'Basalt Eaters',13,'cm',res='microbe',action=[ACT([],ADD()),ACT([USE(2)],OXY())])
last(104,'Warm Vent Colony',8,'cm',req=O(4),res='microbe',action=[ACT([],ADD()),ACT([USE(2)],TEMP())])
last(100,'Salt Flat Swarm',9,'m',req=O(4),res='microbe',vp=RES(2),action=[ACT([],TAKE('microbe'))])
last(164,'Rover Garage',8,'b',vp=1,effect=[ONTILE('city',G('mc',2),any=True)])
last(99,'Sleepy Cask Mites',4,'m',res='microbe',vp=RES(4),action=[ACT([],ADD())])
last(108,'Pond Skimmers',9,'a',[RP('plant',1)],req=T(2),res='animal',vp=RES1,action=[ACT([],ADD())])
last(107,'Dust Hare Burrows',6,'a',[RP('plant',1)],req=O(6),res='animal',vp=RES(2),action=[ACT([],ADD())])
last(160,'Dune Launcher',17,'b',[P('energy',-1)],req=O(hi=8),vp=1,action=[ACT([L('plant',1)],G('mc',7)),ACT([L('steel',1)],G('mc',7))])
last(119,'Rocket Union Hall',23,'e',vp=2,effect=[DISC(2)])
last(139,'Better Metal Works',9,'c',effect=[EFF('steelVal',n=1),EFF('tiVal',n=1)])
last(106,'Kestrel Perches',10,'a',[RP('plant',2)],req=O(13),res='animal',vp=RES1,action=[ACT([],ADD())])
last(53,'Plain Song College',8,'cb',vp=1,effect=[ONTAG('science',dict(op='cycle'),self=True)])
last(85,'Helper Spore Vats',9,'cm',effect=[ONTAG(['plant','microbe','animal'],CH([G('plant',1)],[dict(op='addres',n=1,to='played')]),self=True)])
last(25,'Sunmirror Array',3,'ws',action=[ACT([L('mc',7)],P('energy',1))])
last(30,'Empty Space Kettle',13,'cw',[P('energy',4)],req=TG(science=4),effect=[DISC(2,'space')])
last(69,'Everything Burner',8,'cw',[P('energy',6)],req=TG(science=5),effect=[DISC(2,'space')])
last(143,'Long Night Institute',12,'cb',res='science',vp=dict(per='res',n=2),action=[ACT([L('energy',6)],ADD())])
last(13,'Tin Roof Foundry',11,'b',action=[ACT([L('energy',4)],G('steel',1),OXY())])
last(15,'Ice-Rail Smelter',15,'b',action=[ACT([L('energy',4)],G('steel',2),OXY())])
last(124,'Night Shift Refinery',13,'b',action=[ACT([L('energy',4)],G('ti',1),OXY())])
last(122,'Homeworld Phone Desk',1,'e',effect=[DISC(3,'earth')])
last(3,'Evening Radio Hour',6,'e',effect=[ONTAG('event',G('mc',3))])
last(123,'Earthside Brokers',4,'e',[P('mc',-1)],action=[ACT([],LOOK(1,1,3))])
last(125,'Slagworks Row',4,'b',[TILE('special','nextToCity')],action=[ACT([L('mc',7)],P('steel',1))])
last(90,'Moth Orchard',12,'ap',[TILE('special','nextToGreen')],req=dict(greeneries=1),res='animal',vp=RES(2),effect=[ONTAG(['animal','plant'],ADD(),self=True)])
last(97,'Leaf Litter Crew',5,'m',req=O(3),res='microbe',vp=RES(3),effect=[ONTAG(['animal','plant','microbe'],ADD(),self=True)])
last(102,'Kind Spore Drifts',4,'m',req=T(-14),action=[ACT([],ANY(1,'microbe'))])
last(177,'Frost Cap Orchard',13,'m',req=T(hi=-10),action=[ACT([],G('plant',1)),ACT([],ANY(2,'microbe'))])
last(109,'Ridge Goat Herds',12,'a',[ADD(),RP('plant',1)],req=O(8),res='animal',vp=RES(2),effect=[ONTILE('greenery',ADD())])
last(55,'Weightless Hall',14,'c',req=TG(science=7),vp=3,effect=[DISC(2)])
last(173,'Make-Do Dust School',12,'c',vp=1,effect=[EFF('reqSlack',n=2)])
last(163,'Mist Brigade Contract',3,'',req=T(0),action=[ACT([L('heat',8)],TR(1))])
last(66,'Pocket Almanac',6,'c',effect=[EFF('onStd',do=[G('mc',3)])])
last(203,'Warm Spore Kettles',11,'m',[ADD(3)],res='microbe',action=[ACT([],ADD()),ACT([USE(3)],TR(1))])
last(1,'Orbital Wheel Line',10,'s',[P('energy',-1),P('mc',2)],req=O(5),vp=1,effect=[DISC(2,'space')])
last(111,'Trellis Songbirds',10,'ea',[ADD()],res='animal',vp=RES(2),safe=True,effect=[ONTILE('city',ADD(),any=True)])
last(92,'Thin Air Nesting Cliffs',5,'',effect=[EFF('protect')])
last(140,'Bubble Works Console',12,'b',req=S(2),action=[ACT([L('energy',3)],OXY())])
last(112,'Salt Marsh Fowl Farm',13,'a',[P('plant',-1),P('mc',2)],req=O(9),res='animal',vp=RES1,action=[ACT([],ADD())])
last(59,'Long Table Debates',10,'ceb',res='science',vp=1,effect=[ONTAG('science',CH([ADD()],[USE(1),DRAW(1)]),self=True)])
last(11,'Harbour Well Pumps',18,'b',action=[ACT([L('mc',8,pay='steel')],OC())])
last(5,'Cinder Current Exchange',4,'wb',action=[ACT([],dict(op='swap',what='res',r='energy',to='mc'))])
last(58,'Fenced Dig Monument',11,'c',[TILE('special')],action=[ACT([L('mc',2)],DRAW(1))])
last(52,'Beacon Town',13,'tb',[P('energy',-1),TILE('city'),P('mc',-2,slack=1)],effect=[ONTILE('city',P('mc',1),any=True)])
last(187,'Under-Frost Blasters',6,'b',action=[ACT([L('mc',10)],P('heat',2))])
last(178,'Thinking Pump Hall',21,'cb',[P('energy',-1)],req=TG(science=3),vp=1,action=[ACT([],DRAW(2))])
# ---------- events ----------
event(147,'Stray Boulder Shower',14,'s',[TEMP(),G('ti',2),RR('plant',3)])
event(145,'Frozen Gift Rock',21,'s',[TEMP(),OC(),RR('plant',3)])
event(180,'Big Hail Season',27,'s',[TEMP(2),G('ti',4),RR('plant',4)])
event(150,'Cargo Drop',16,'es',[CH([G('plant',3)],[ANY(3,'microbe')],[ANY(2,'animal')]),OC()])
event(206,'Farewell Flyby',24,'es',req=TG(science=5),vp=4)
event(151,'Salt Wind Release',14,'',[TR(2)])
event(165,'Fertile Boulder Splash',31,'s',[TR(2),TEMP(),dict(op='iftags',tag='plant',n=3,then=[P('plant',4)],other=[P('plant',1)])])
event(156,'Rogue Moonlet Falls',31,'s',[TEMP(3),G('steel',4),RR('plant',8)])
event(155,'Sick Season',1,'m',[CH([dict(op='rcard',kind='animal',n=2)],[RR('plant',5)])])
event(148,"Prospector's Rush",5,'',[G('steel',5)])
event(152,'Deep Dig Party',12,'',[OXY(),RR('plant',2),G('steel',2)])
event(205,'Chalk Line Surveyors',1,'',[dict(op='claim')])
event(168,'Comet Tug Run',23,'s',[G('plant',2),OXY(),OC()])
event(146,'Twin Ice Fall',23,'s',[OC(2)])
event(32,'Berg on a Parachute',36,'s',[TEMP(2),OC(2),RR('plant',6)])
event(176,'Lamplight Handshakes',7,'e',[LOOK(4,2)])
event(126,'Friendly Stamp',7,'e',[TR(2)],vp=-2)
event(61,'Cut Cable Night',1,'',[CH([RR('ti',3)],[RR('steel',4)],[RR('mc',7)])])
event(201,'Masked Salvage Crew',1,'',[CH([STEAL('steel',2)],[STEAL('mc',3)])])
event(149,'Quick Tide',7,'',[OC(1,flood=4)],vp=-1)
event(171,'Lava Burp',18,'',[TEMP(2),TILE('special','volcanic')])
event(135,'Forty Crate Landing',36,'es',[OC(),DRAW(2),CH([G('plant',5)],[ANY(4,'animal')])],vp=2)
event(60,'Stamp of Approval',1,'',[dict(op='addres',n=1,to='used')])
event(94,'Windfall Mortgage',3,'e',[P('mc',-1),G('mc',10)])
event(158,'Ice Caravan',15,'s',[OC(),DRAW(1)])
event(170,'Canned Smog Shipment',7,'es',[P('heat',1),G('heat',3)])
event(172,'Sky Garden Shipment',23,'es',[TR(1),G('plant',4),ANY(3,'microbe'),ANY(2,'animal')])
event(174,"Ring Shepherd's Rock",26,'s',[P('heat',3),P('plant',1),ANY(2,'microbe')])
event(162,'Seven Day Thaw',5,'',[OC()],req=T(2))
event(161,'Sunburst Hollow',1,'',[L('heat',5),CH([G('plant',4)],[ANY(2,'animal')])])
event(64,'Ground Frost Fans',8,'',[OC()],req=T(-8))
event(207,"Inventors' Fair Fireworks",2,'c',[LOOK(3,1)])
event(4,'Moonlit Shift Ledger',0,'',[dict(op='next',disc=8)],vp=-1)
event(133,'Crated Blanket Gas',9,'es',[P('heat',2)])
event(167,'Rocket Show Day',5,'cs',[DRAW(2)])
event(51,'Drawing Board Wall',4,'c',[dict(op='next',slack=2)])
event(182,'Seep Well Samples',11,'',[OC()])
# ---------- companies: start = what lies on the mat, first = the first action of the game ----------
CORPS=[]
def corp(i,name,tags,mc,flavor,**k): CORPS.append(dict(id=i,name=name,tags=[TAG[x] for x in tags],mc=mc,flavor=flavor,**k))
corp('c00','Open Charter','',42,'A good first day on Ochre.',beginner=True,freeCards=True)
corp('c01','Sunward Lanterns','j',42,'Every launch lights a window.',start=[P('ti',1),P('mc',1)],effect=[ONTAG('jovian',P('mc',1),any=True)])
corp('c02','Sandstitch Guild','b',30,'We stitch the dunes together.',start=[G('steel',20)],effect=[ONTAG('event',G('mc',2))])
corp('c03','Verdigris Works','p',36,'Green is a colour of money.',start=[P('plant',2),G('plant',3)],effect=[EFF('greenCost',n=7)])
corp('c04','Tidewater Charter','',57,'Think big, pay late.',effect=[EFF('onPay',min=20,do=[G('mc',4)])])
corp('c05','Brightwater Exchange','e',60,'Somebody at home always owes us.',effect=[DISC(3,'earth')])
corp('c06','Ironbloom Reactors','s',42,'Warm hands, warm planet.',start=[P('heat',3)],effect=[EFF('heatAsMc')])
corp('c07','Orrery Collective','c',45,'It works in theory. Wait.',first=[DRAW(3)],effect=[EFF('reqSlack',n=2)])
corp('c08','Cometline Salvage','s',23,'Finders, keepers, sellers.',start=[G('ti',10)],effect=[EFF('tiVal',n=1)])
corp('c09','Ranger Collective','w',48,'We keep the lights on out here.',start=[P('energy',1)],effect=[DISC(3,'power'),EFF('stdDisc',n=3,which='power')])
corp('c10','Deepglass Mining Co.','bb',30,'There is always a layer below.',start=[G('steel',5),P('steel',1)],effect=[EFF('onBonus',do=[P('steel',1)])])
corp('c11','Moonrise Board','b',40,'First a street, then a skyline.',first=[TILE('city')],effect=[ONTILE('city',P('mc',1),any=True,planet=True),ONTILE('city',G('mc',3))])
corp('c12','Grey Harbor Syndicate','e',40,'We were all in favour.',action=[ACT([L('mc',3)],TR(1),need='raised')])
# the corporate block: 71 projects and 2 companies that the simple start leaves out (public card list)
BLOCK='002 003 004 005 006 007 009 010 012 014 017 018 023 030 044 048 053 055 058 059 060 061 063 065 066 067 068 069 070 072 073 074 075 079 085 092 094 095 099 115 118 119 121 122 123 125 126 134 139 143 144 148 155 157 160 163 167 176 178 181 183 184 185 188 190 199 201 204 205 206 207'.split()
assert len(set(BLOCK))==71
for x in BLOCK: CARDS['p'+x]['block']=1
for c in CORPS:
    if c['id'] in('c01','c05'): c['block']=1
# ---------- sentences ----------
RN=dict(mc='credit',steel='steel',ti='titanium',plant='plant',energy='energy',heat='heat')
def res(n,r): return '%d %s%s'%(n,RN[r],'s' if n!=1 and r in('mc','plant') else '')
def kinds(n,k): return '%d %s%s'%(n,k,'' if n==1 or k=='science' else 's')
PER=dict(kinds='different tag you have in play',hand='card in your hand',shore='city or special tile beside an ocean, whoever owns it',parties='party in which you have a delegate',bare='empty space beside your tiles',plain='card of yours without a tag, this one too',floaters='floater you have',outposts='outpost of yours',outpostsAll='outpost in play',cities='city of yours',citiesAll='city in play',citiesPlanet='city on the planet',events='event played so far, by anyone')
def per(o):
    k=o['per'].split(':');d=o.get('div',1)
    if k[0]=='pair': return 'per pair of '+' and '.join(k[1].split(','))+' tags you have'
    if k[0]=='tags': return 'per '+' and '.join(k[1].split(','))+' tag you have'
    if k[0]=='tag': return 'per %s tag you have'%k[1] if d==1 else 'per %d %s tags you have'%(d,k[1])
    if o['per']=='here': return 'for each %s here'%o['_res']+(', the paid one too' if o.get('plus') else '')+(', at most %d'%o['max'] if o.get('max') else '')
    if k[0]=='tagAll': return 'per %s tag in all play'%k[1]
    if d>1 and k[0] in PER: return 'per %d %ss'%(d,PER[k[0]].split(' ')[0])+' '+' '.join(PER[k[0]].split(' ')[1:])
    if k[0]=='tagOthers': return 'per %s tag the others have'%k[1]
    return 'per '+PER[o['per']]
TILES=dict(city='a city',greenery='a greenery',special='a special tile')
WHOLE={'offmap:m1':'Place a city on Lantern Moon Port, off the map.','offmap:m2':'Place a city on Far-Moon Habitat, off the map.','offmap:m3':'Place a city on the Sky Ring, off the map.','noctis':'Place a city on the Rift City Site.','offmap:v1':'Place a city on Morning Station, off the map.','offmap:v2':'Place a city on White Dust Moon, off the map.','offmap:v3':'Place a city on the Furnace Plain of Zohra, off the map.','offmap:v4':'Place a city on Cloudtop above Zohra, off the map.'}
WH=dict(noCity=' beside no city',nextToSea=' beside an ocean',bonusCity=' on a steel or titanium space',volcanic=' on a volcano',volcanicAny=' on a volcano, even beside other cities',isolated=' with no tile next to it',ocean=' on a sea space',bonus=' on a steel or titanium space',bonusOwn=' on a steel or titanium space next to a tile of yours',nextToCity=' next to a city',nextToGreen=' next to a greenery',twoCities=' next to two or more cities')
def low(s): return s[0].lower()+s[1:]
def op(o,c):
    k=o['op'];n=o.get('n',0);r=o.get('r')
    if o.get('per')=='here': o=dict(o,_res=c['res'])
    pr=lambda n:res(n,r).replace('credits','credit').replace('plants','plant')
    more=dict(nothing='Do nothing.',tuck='Put a space or building card from your hand here, open, with %d cubes on it. You may play it from here: each cube makes it 1 cheaper.'%n,tuckmore='Double the cubes on a card here.',
        wattlook='Spend any amount of energy, look at as many cards and keep 1.',buywatt='Pay %d credits for each energy you want.'%n,sue='Take %d credits from a player who took something from you this generation. This card goes to that player.'%n,
        gardencity='Turn one of your greeneries into a city, whatever lies around it. You get the bonus of the space again.',camp='Put a camp on a free land space. No tile can go there.',campstep='Move the camp to a free space next to it and take what that space gives.',
        showhand='Show your hand: 1 credit for each card.',backevents='Take back up to %d events you played, none that placed a special tile.'%n,cathedral='Build a bell tower in a city without one. Its owner may pay 2 credits for a card.',
        merge='Look at %d companies and take one as a second company, with its credits. Then pay %d credits.'%(n,o['pay'] if k=='merge' else 0),echo='Your other head start works a second time.',twoacts='Take 2 actions at once.',
        twostd='Now buy %d projects from the board. If you cannot pay for the second, lose 10 credits instead.'%n,heal='Take 1 disease from here for +1 rating. If none is here you may close this company for +3 rating.',rivalprod='Each rival loses %d credit production.'%n)
    if k=='fine': return 'Lose %s.'%res(n,r or 'mc')
    if k in more: return more[k]
    if k=='copyprod' and o.get('twice'): return 'Repeat the production of up to two of your building cards.'
    if k=='ocean' and o.get('first'): return 'Place an ocean: the first player says where.'
    if k=='claim' and o.get('near'): return 'Mark a free land space beside a tile or a mark of yours: only you may build there.'
    if k=='addper' and not o.get('tag'): return 'Add %s %s to one card of yours.'%(kinds(n,o['kind']),per(o))
    if k=='prod': return '%s%s production.'%('+' if n>0 else '-',pr(abs(n)))
    if k=='gain': return 'Gain %s.'%res(n,r)
    if k=='lose': return 'Pay %s%s.'%(res(n,r),' (steel counts too)' if o.get('pay')=='steel' else '')
    if k=='rprod': return 'One player you choose loses %s production.'%pr(n)
    if k=='rres': return 'You may remove up to %s from a player%s.'%(res(n,r),' with a %s tag'%o['tag'] if o.get('tag') else '')
    if k=='steal': return 'Steal up to %s from another player.'%res(n,r)
    if k=='rcard': return 'You may remove up to %s from a card of a player.'%kinds(n,o['kind'])
    if k=='take': return 'Move 1 %s from any card to this one.'%o['kind']
    if k=='temp': return 'Raise the temperature %d step%s.'%(n,'' if n==1 else 's')
    if k=='oxy': return 'Raise oxygen %d step%s.'%(n,'' if n==1 else 's')
    if k=='ocean': return ('Place an ocean' if n==1 else 'Place %d oceans'%n)+(' on a land space' if o.get('where') else '')+'.'+(' You may remove %d credits from one owner of a tile beside it.'%o['flood'] if o.get('flood') else '')
    if k=='tr': return '%s%d rating.'%('+' if n>0 else '',n)
    if k=='trper': return '+%d rating %s.'%(n,per(o))
    if k=='tile' and o.get('again'): return 'Place a city and take the bonus printed on its space three times.'
    if k=='tile': return WHOLE.get(o.get('where')) or 'Place %s%s.'%(TILES[o['t']],WH.get(o.get('where'),''))+(' +1 production of that metal.' if o.get('mine') else '')
    if k=='draw': return 'Draw %d card%s.'%(n,'' if n==1 else 's')
    if k=='look': return 'Look at the top card: buy it for %d, or drop it.'%o['pay'] if o['pay'] else 'Look at %d cards, keep %d.'%(n,o['keep'])
    if k=='anyres': return 'Gain %d cube%s of one kind you choose.'%(n,'' if n==1 else 's')
    if k=='payany': return 'Pay %d cube of any kind.'%n
    if k=='board': return 'Draw a head start: drop it, or pay 12 credits and take 1 cube from here to play it.'
    if k=='allup': return 'Every open outpost marker goes up %d steps.'%n
    if k=='cashany': return 'Take any number of %ss from here for as many cubes of one kind.'%c['res']
    if k=='floorprod': return 'Every production of yours under 1 becomes 1.'
    if k=='recess': return 'Each rival loses 5 credits and 1 credit production.'
    if k=='govstep': return 'Raise one track a step, or place an ocean, without rating or bonus.'
    if k=='sellhand': return 'Drop any number of cards: %d credits for each.'%n
    if k=='passnow': return 'This is also your pass.'
    if k=='spread': return 'Add 1 to each of %d different cards of yours that already hold something.'%n
    if k=='survey': return 'Turn over %d cards: Zohra cards are yours free, the others you may buy.'%n
    if k=='delegate' and o.get('per'): return 'Add a delegate of yours to a party %s.'%per(o)
    if k=='delegate': return ('Add a delegate of yours to a party.' if n==1 else 'Add %d delegates of yours to one party.'%n if o.get('same') else 'Add %d delegates of yours, each to any party.'%n)
    if k=='oust': return 'Send a delegate home who does not lead a party.'
    if k=='swapdel': return 'Put a delegate of yours in the place of a neutral one who does not lead.'
    if k=='chair': return 'Your delegate becomes chairman.'
    if k=='sellprod': return 'Give up 1 production of any kind for %d of that kind.'%n
    if k=='settle': return 'Settle an outpost%s.'%(', even where you already have one' if o.get('any') else '')
    if k=='fleet': return 'You get one more ship.'
    if k=='markers': return 'Move the marker of one outpost tile up a step and that of another one down a step.'
    if k=='bonuses': return 'Take the settler bonus of every outpost of yours.'
    if k=='newtile': return 'Add one more outpost tile of your choice to the table.'
    if k=='freetrade': return 'Trade for free.'
    if k=='drawper': return 'Draw %d card%s %s.'%(n,'' if n==1 else 's',per(o))
    if k=='sister': return 'Raise Zohra %d step%s.'%(n,'' if n==1 else 's')
    if k=='addper': return 'Add %s %s to %s card.'%(kinds(n,o['kind']),per(o),an(o['tag']))
    if k=='drop': return 'Drop %s from your hand.'%('a card' if n==1 else '%d cards'%n)
    if k=='rdraw': return 'Each rival draws %d card%s.'%(n,'' if n==1 else 's')
    if k=='spend': return 'Take %s from any card of yours.'%kinds(n,o['kind'])
    if k=='cashres': return 'Take any number of %ss from here: %s for each.'%(c['res'],res(n,r))
    if k=='again': return 'Use an action once more that you already used this generation.'
    if k=='addres' and o.get('per'): return 'Add %s here %s.'%(kinds(n,c['res']),per(o))
    if k=='addres' and o.get('mine'):
        what=kinds(n,o['kind']) if o.get('kind') else '%d of its own kind'%n
        return ('Add %s to %s%scard.'%(what,'another ' if o.get('other') else 'a ',o['tag']+' ' if o.get('tag') else '')).replace('to a card','to any card of yours')
    if k=='addres':
        if o['to']=='used': return 'Add 1 to a card of yours that already holds something.'
        if o['to']=='played': return 'Add 1 to the card you just played.'
        return 'Add %s to %s.'%(kinds(n,o.get('kind') or c.get('res')),'this card' if o['to']=='self' else 'another card')
    if k=='useres': return 'Take %s from here.'%kinds(n,c['res'])
    if k=='gainper': return 'Gain %s %s.'%(res(n,r),per(o))
    if k=='prodper': return '+%s production %s.'%(pr(n),per(o))
    if k=='choose': return 'Choose: '+', or '.join(' and '.join(low(op(x,c)).rstrip('.') for x in l) for l in o['opts'])+'.'
    if k=='copyprod': return 'Repeat the production of one of your building cards.'
    if k=='swap': return 'Turn any amount of your heat production into credit production.' if o['what']=='prod' else 'Turn any amount of energy into as many credits.'
    if k=='iftags': return '%s With %d %s tags: %s'%(ops(o['other'],c),o['n'],o['tag'],ops(o['then'],c).replace('.',' instead.'))
    if k=='claim': return 'Mark a free land space: only you may build there.'
    if k=='next': return 'Your next card this generation costs %d less.'%o['disc'] if o.get('disc') else 'Planet requirements of your next card this generation may be %d steps off.'%o['slack']
    if k=='reveal': return 'Turn over the top card. If it has a %s tag, %s'%(o['tag'],low(ops(o['do'],c)))
    if k=='find' and o.get('icon') in('"party"','"req"'): return 'Turn over cards until you find %d that need%s %s. Keep those, drop the rest.'%(n,'s' if n==1 else '','a party' if 'party' in o['icon'] else 'something')
    if k=='find': return 'Turn over cards until you find %d %s. Keep those, drop the rest.'%(n,'with a %s tag'%o['tag'] if o.get('tag') else 'that show a %s'%o['icon'] if o.get('icon') else 'without a tag')
    if k=='lowprod': return '+%d to the lowest of your productions.'%n
    if k=='openers': return 'Draw %d head starts, play 1, drop the others.'%n
    if k=='freeprize': return 'Fund a prize for free.'
    if k=='playhand': return 'Now play a card from your hand%s.'%(' for %d less'%o['disc'] if o.get('disc') else ' and ignore what it needs from the planet')
    if k=='cycle': return 'You may drop a card to draw one.'
    raise SystemExit('no sentence for '+json.dumps(o))
def ops(l,c): return ' '.join(op(o,c) for o in l)
def orl(t): return t if isinstance(t,str) else ', '.join(t[:-1])+' or '+t[-1]
def an(w): return ('an ' if w[0] in 'aeiou' else 'a ')+w
def eff(e,c):
    k=e['e'];n=e.get('n')
    if k=='disc' and e.get('tag')=='req': return 'Cards that need something cost you %d less.'%n
    if k=='tiVal' and n<0: return 'Your titanium is worth %d less.'%-n
    if k=='protectPlants': return 'Others cannot remove your plants.'
    if k=='onAdd': return 'Each %s you put on any card: '%e['kind']+low(ops(e['do'],c))
    if k=='onWarm': return 'Each temperature step you raise: '+low(ops(e['do'],c))
    if k=='keepWatt': return 'At each harvest you choose how much energy turns into heat.'
    if k=='plantPay': return 'When you pay for a card with a building tag, each plant is worth %d credits.'%n
    if k=='vermin': return 'With %d animals here at the end, every player loses 1 point for each own city.'%n
    if k=='markPay': return 'Each tile you place on a mark of yours: gain %d credits.'%n
    if k=='neighbour': return 'Each time a tile of yours and a tile of a rival become neighbours: gain 1 cube of any kind.'
    if k=='payVictim': return 'Whoever makes another player lose something pays that player %d credits.'%n
    if k=='onTag' and e.get('them'): return 'Each time anyone plays a %s tag: that player gains 2 credits or adds 1 %s to that card, and you gain 2 credits.'%(e['tag'],e['tag'])
    if k=='disc': return 'Your %scards cost %d less.'%(e['tag']+' ' if e.get('tag') else '',n)
    if k=='onTag':
        w=an(orl(e['tag']));w=an(e['tag'])+' event' if e.get('event') else w if e['tag']=='event' else w+' tag'
        return 'Each time %s %s%s: %s'%('anyone plays' if e.get('any') else 'you play',w,', this card too' if e.get('self') else '',low(ops(e['do'],c)))
    if k=='onTile': return 'Each time %s %s%s: %s'%('anyone places' if e.get('any') else 'you place',an(e['t']),' on the planet' if e.get('planet') else '',low(ops(e['do'],c)))
    if k=='onBonus': return 'Each time you cover a steel or titanium space: '+low(ops(e['do'],c))
    if k=='onStd': return 'Each time you buy a project (not when selling cards): '+low(ops(e['do'],c))
    if k=='onPay' and e.get('cards'): return 'Each time you play a card priced %d or more: %s'%(e['min'],low(ops(e['do'],c)))
    if k=='onPay': return 'Each time you play a card or buy a project priced %d or more: %s'%(e['min'],low(ops(e['do'],c)))
    if k=='steelVal': return 'Your steel is worth %d more.'%n
    if k=='tiVal': return 'Your titanium is worth %d more.'%n
    if k=='reqSlack': return 'Planet requirements may be %d steps off for you.'%n
    if k=='stdDisc': return 'The power project costs you %d less.'%n
    if k=='greenCost': return 'A greenery costs you %d plants.'%n
    if k=='pays': return 'When you pay for a card with %s tag, each %s here is worth %d credits.'%(an(orl(e['tag'])),c['res'],n)
    if k=='onLead': return 'Each time you become leader of a party: '+low(ops(e['do'],c))
    if k=='onGive': return 'Each time this card gets %s: '%an(c['res'])+low(ops(e['do'],c))
    if k=='skipTR': return 'You do not get the first step of rating in each action phase.'
    if k=='onAct': return 'Once in each action in which a production of yours rises: '+low(ops(e['do'],c))
    if k=='onTR': return 'Each step your rating rises: '+low(ops(e['do'],c))
    if k=='onStep' and e.get('own'): return 'Each time you raise Zohra a step: '+low(ops(e['do'],c))
    if k=='onTrade': return 'Each time you trade: '+low(ops(e['do'],c))
    if k=='freeGoals': return 'Goals and prizes cost you nothing.'
    if k=='onPlain': return 'Each time you play a card without a tag: gain 4 credits. With exactly 1 tag: gain 1 credit.'
    if k=='onTwo': return 'Each time you play a card with 2 or more tags: '+low(ops(e['do'],c))
    if k=='paysStd' and e.get('only'): return 'When you buy an ocean or a temperature step, each %s here is worth 1 credit.'%c['res']
    if k=='paysStd': return 'When you buy a project, each %s here is worth %d credits.'%(c['res'],n)
    if k=='influence': return '+%d influence in the council.'%n
    if k=='seaBonus': return 'A tile beside the sea gives you %d credits per ocean instead of 2.'%n
    if k=='calm': return 'At each harvest, if your rating did not rise this generation: add 1 %s here and gain %d credits.'%(c['res'],n)
    if k=='tradeDisc': return 'Trading costs you %d less, whatever you pay with.'%n
    if k=='tradeStep': return 'Before you trade you may move that marker up %d step%s.'%(n,'' if n==1 else 's')
    if k=='newKind': return 'Each time you play a kind of tag you did not have yet (not on events): '+low(ops(e['do'],c))
    if k=='cardPrice': return 'Each card you buy costs you %d instead of 3, the first ones too.'%n
    if k=='onSettle': return 'Each time anyone settles an outpost: '+low(ops(e['do'],c))
    if k=='heatFrom': return 'Each %s here may be spent as %d heat.'%(c['res'],n)
    if k=='onStep': return 'Each time anyone raises Zohra a step: '+low(ops(e['do'],c))
    if k=='prodGain': return 'Each step of production you gain also gives you 1 of that kind at once.'
    if k=='sisterSlack': return 'What a card needs from Zohra may be %d steps off for you.'%n
    if k=='onVP': return 'Each time you play a card worth 0 or more printed points: '+low(ops(e['do'],c))
    if k=='heatAsMc': return 'You may pay with heat, 1 credit each.'
    if k=='protect': return 'Others cannot remove your plants, animals and microbes.'
    raise SystemExit('no sentence for '+k)
def price(l,c):
    w=[]
    for o in l:
        if o['op']=='lose' and o.get('less'): w.append('pay 12 credits, 1 less for each Zohra tag you have,')
        elif o['op']=='lose': w.append('pay '+res(o['n'],o['r'])+(' (%s counts too)'%RN[o['pay']] if o.get('pay') else ''))
        elif o['op']=='drop': w.append('drop a card')
        elif o['op']=='payany': w.append('pay 1 cube of any kind')
        elif o['op']=='spend': w.append('take %s from any cards of yours'%kinds(o['n'],o['kind']))
        elif o['op']=='prod': w.append('give up %d %s production'%(-o['n'],RN[o['r']]))
        else: w.append('take %s from here'%kinds(o['n'],c['res']))
    return ' and '.join(w)
def one(a,c):
    s=low(' and '.join([op(a['do'][0],c).rstrip('.')]+[low(op(o,c)).rstrip('.') for o in a['do'][1:]]))
    if a['cost']: s=price(a['cost'],c)+' to '+s.replace('+','get +',1) if a['do'][0]['op']!='reveal' else price(a['cost'],c)+' and '+s
    return s+(', only if you have no energy' if a.get('need')=='dark' else ', only if your rating rose this generation' if a.get('need') else '')
def vp(c):
    v=c.get('vp')
    if not v: return ''
    if not isinstance(v,dict): return 'Costs you %d point%s at the end.'%(-v,'' if v==-1 else 's') if v<0 else 'Worth %d point%s.'%(v,'' if v==1 else 's')
    n,e=v.get('n',1),v.get('every',1);pt='%d point%s '%(n,'' if n==1 else 's')
    if v['per']=='res': return pt+('per %s here.'%c['res'] if e==1 else 'per %s here.'%kinds(e,c['res']))
    if v['per']=='found': return '%d points if at least 1 %s lies here.'%(n,c['res'])
    return pt+dict(adjOcean='per ocean next to it.',cityAdj='per city next to it.',tag='per %s tag you have.'%v.get('tag'),citiesAll='per %d cities in play.'%e,outpostsAll='per %d outposts in play.'%e,spires='per city with a bell tower.')[v['per']]
def sentence(c):
    t=[]
    if c.get('start'): t.append('Start: '+low(ops([o for o in c['start'] if not(c['id']=='c01' and o['r']=='mc')],c)))
    if c.get('first'): t.append('Your first action: '+low(ops(c['first'],c)))
    t+=[ops(c.get('play',[]),c)]+[eff(e,c) for e in c.get('effect',[])]
    if c['id']=='c01': t.append('This company counts as the first one.')
    if c.get('action'): t.append('Action: '+', or '.join(one(a,c) for a in c['action'])+'.')
    if c.get('safe'): t.append('Nobody can remove them.')
    t.append('Costs that player 1 point at the end.' if c['id']=='e13' else vp(c));return ' '.join(x for x in t if x)
if __name__=='__main__':
    cards=[CARDS[i] for i in sorted(CARDS)]
    for c in cards+CORPS: c['text']=sentence(c)
    CORPS[0]['text']='Plain start: 42 credits and 10 cards, all free to keep. No special power.'
    missing=[i for i in ('p%03d'%k for k in range(1,209)) if i not in CARDS]
    assert not missing,missing
    assert len({c['name'].lower() for c in cards+CORPS})==221
    for f,l in(('cards',cards),('corps',CORPS)): json.dump(l,open(os.path.join(D,f+'.json'),'w',encoding='utf-8'),indent=1,ensure_ascii=False)
    print('%d cards, %d companies'%(len(cards),len(CORPS)))
