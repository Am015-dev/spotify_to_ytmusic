// ---------- hull shapes of the later boxes, made with the kit of three3d.js (+x forward, y up). Each game model is one function here ----------
// Outlaw "Adder": a slim spine between two long upright blades that open like a jaw
DESIGN.adder=K=>{K.add('hull',latheX([[0,1.9],[.18,1.6],[.38,.9],[.42,0],[.36,-1.1],[.22,-1.6]],14,.75,1));K.add('glass',canopyG(.9,.44,.28),[.75,.24,0]);K.add('hull2',plate([[.5,-.16],[.5,.16],[-1.7,.1],[-1.7,-.1]],.14),[0,.32,0]);
  K.pair('hull2',()=>box(.5,.14,.7),[-.4,0,.6]);K.pair('hull',()=>plate([[2.1,.05],[.9,.5],[-1.3,.62],[-2.1,.3],[-2.1,-.3],[-1.3,-.62],[.9,-.5],[2.1,-.05]],.13,.05),[0,0,1.05],[PI/2+.28,0,0]);
  K.pair('trim',()=>plate([[1.9,.05],[.8,.3],[-1.2,.36],[-1.2,.22],[.8,.16]],.03,0),[0,.03,1.15],[PI/2+.28,0,0]);K.pair('metal',()=>cyl(.05,.04,1.1,8),[1.6,-.12,.3]);
  for(const sd of [1,-1]){engine(K,[-2.05,0,1.05*sd],.2);K.fx.push({k:'lamp',p:[-1.6,.62,1.2*sd],c:0x7dffb0,s:.5,blink:1,ph:sd})}engine(K,[-1.6,0,0],.24)};
// Outlaw "Gnat": one round pod hung under a single tall blade wing
DESIGN.gnat=K=>{K.add('hull',latheX([[0,1.1],[.35,.9],[.56,.3],[.55,-.4],[.35,-1.1]],14),[0,0,0]);K.add('glass',canopyG(.9,.7,.42),[.4,.3,0]);K.add('hull2',plate([[.9,-.12],[.9,.12],[-1.3,.12],[-1.3,-.12]],.2),[0,.5,0]);
  K.pair('hull2',sd=>plate([[.5,.4*sd],[.1,1.7*sd],[-.35,2.2*sd],[-.75,2.15*sd],[-.9,.4*sd]],.09),[0,.12,0],[-.2,0,0]);K.pair('trim',sd=>plate([[.02,1.62*sd],[-.38,2.08*sd],[-.68,2.04*sd],[-.6,1.55*sd]],.03,0),[0,.2,0],[-.2,0,0]);
  K.pair('metal',()=>cyl(.05,.045,1.3,8),[.75,.42,1.62]);K.add('hull',plate([[-.4,0],[-1.6,0],[-1.9,.85],[-1.35,.85]],.08),[0,.45,0],[PI/2,0,0]);engine(K,[-1.15,0,0],.34);
  for(const sd of [1,-1])K.fx.push({k:'lamp',p:[-.6,.55,2.1*sd],c:0x7dffb0,s:.45,blink:1,ph:sd})};
// Outlaw "Reaver" drone (large base): no cockpit; a ring-backed skull with three forward claws and one sensor eye
DESIGN.reaver=K=>{K.add('hull',plate([[1.6,.7],[.9,1.5],[-1.2,1.9],[-2.5,1.2],[-2.2,0],[-2.5,-1.2],[-1.2,-1.9],[.9,-1.5],[1.6,-.7]],.6,.14));K.add('hull2',latheX([[0,2.1],[.4,1.8],[.75,1],[.7,0],[.4,-1]],14,.7,1),[0,.2,0]);
  K.pair('hull',sd=>plate([[.6,1.35*sd],[2.2,1.75*sd],[3.7,1.05*sd],[3.75,.85*sd],[2.2,1.25*sd],[.9,.85*sd]],.32,.08),[0,-.05,0]);K.pair('trim',sd=>plate([[1.2,1.42*sd],[2.2,1.62*sd],[3.3,1.12*sd],[2.2,1.4*sd]],.03,0),[0,.2,0]);
  K.add('hull',plate([[.4,0],[1.2,.6],[3.1,.25],[3.15,.05]],.2,.05),[0,.45,.1],[PI/2,0,0]);K.add('hot',sphere(.2,12,8),[2.05,.25,0]);K.add('metal',new THREE.TorusGeometry(1.15,.12,8,28),[-.9,.45,0],[PI/2,0,0]);
  K.pair('metal',()=>cyl(.07,.06,1.4,8),[2.4,-.25,.45]);for(let i=0;i<6;i++)K.add('metal',box(.22,.12,.5),[-.5-(i%3)*.5,.4,i<3?1.1:-1.1]);
  for(const sd of [1,-1]){engine(K,[-2.45,0,.8*sd],.38);K.fx.push({k:'lamp',p:[-1.2,.35,1.8*sd],c:0x7dffb0,blink:1,ph:sd})}engine(K,[-2.2,0,0],.26)};
// Outlaw "Barge" (large base): a tall slab of a transport, wide shoulders and a stepped tower at the back
DESIGN.barge=K=>{K.add('hull',plate([[2.6,.8],[2.2,1.5],[-1.6,2.2],[-2.5,1.8],[-2.5,-1.8],[-1.6,-2.2],[2.2,-1.5],[2.6,-.8]],.9,.14));K.add('hull2',box(1.7,.7,2.4),[-1.3,.8,0]);K.add('hull2',box(.9,.5,1.3),[-1.5,1.35,0]);K.add('glass',box(.1,.2,1),[-1.02,1.45,0]);
  K.pair('hull2',sd=>plate([[1.6,1.4*sd],[-1.2,2.05*sd],[-1.2,2.75*sd],[.6,2.4*sd]],.3,.08),[0,-.1,0]);K.pair('trim',sd=>plate([[1.9,.5*sd],[-.3,.7*sd],[-.3,1*sd],[1.8,.9*sd]],.04,0),[0,.48,0]);K.pair('metal',()=>cyl(.09,.07,1.3,8),[2.6,0,.45]);for(let i=0;i<4;i++)K.add('metal',box(.2,.12,1),[.9-i*.35,.5,0]);
  for(const sd of [1,-1]){engine(K,[-2.55,0,1*sd],.45);K.fx.push({k:'lamp',p:[.4,.1,2.4*sd],c:0x7dffb0,blink:1,ph:sd})}engine(K,[-2.55,.5,0],.3)};
// Outlaw "Jackal": a snub nose, four short swept wings in an X and one fat engine
DESIGN.jackal=K=>{K.add('hull',latheX([[0,1.7],[.2,1.5],[.4,.8],[.46,-.2],[.4,-1.4]],14,.85,1));K.add('glass',canopyG(.95,.46,.3),[.5,.3,0]);K.add('nozzle',cyl(.42,.46,.4,16),[-1.4,0,0]);engine(K,[-1.6,0,0],.38);
  for(const up of [1,-1]){K.pair('hull2',sd=>plate([[.3,.3*sd],[-.5,1.6*sd],[-1.2,1.6*sd],[-1.1,.3*sd]],.09),[0,.05*up,0],[-.42*up,0,0]);K.pair('trim',sd=>plate([[-.35,1.35*sd],[-.5,1.62*sd],[-1.2,1.62*sd],[-1.18,1.35*sd]],.11,0),[0,.05*up,0],[-.42*up,0,0]);K.pair('metal',()=>cyl(.045,.04,1.2,8),[.1,.62*up,1.45])}
  for(const sd of [1,-1])K.fx.push({k:'lamp',p:[-1.1,.65,1.5*sd],c:0x7dffb0,s:.5,blink:1,ph:sd})};
// Compact "Mule" bomber: a blunt cab, a dorsal ball turret and three fat engine drums on stub wings
DESIGN.mule=K=>{K.add('hull',plate([[1.7,.35],[1.2,.6],[-1.2,.7],[-1.7,.4],[-1.7,-.4],[-1.2,-.7],[1.2,-.6],[1.7,-.35]],.65,.12));K.add('glass',canopyG(1,.7,.4),[1,.3,0]);K.add('hull2',box(1.4,.2,2.6),[-.6,.05,0]);
  K.pair('hull2',()=>latheX([[.3,.9],[.44,.6],[.44,-.7],[.36,-1]],14),[-.7,0,1.35]);K.pair('trim',()=>cyl(.46,.46,.25,14),[-.2,0,1.35]);K.add('metal',cyl(.34,.34,.2,16),[-.3,.42,0],[0,0,PI/2]);K.add('hull',new THREE.SphereGeometry(.32,14,8,0,PI*2,0,PI/2),[-.3,.52,0]);K.pair('metal',()=>cyl(.045,.045,.9,8),[.2,.62,.12]);
  for(let i=0;i<3;i++)K.add('metal',box(.28,.16,.5),[.5-i*.5,-.4,0]);for(const sd of [1,-1]){engine(K,[-1.7,0,1.35*sd],.32);K.fx.push({k:'lamp',p:[-.7,.45,1.35*sd],c:sd>0?0x6fff9a:0xff5050,s:.5,blink:1,ph:sd})}engine(K,[-1.75,0,0],.3)};
// Armada "Bulwark" bomber: three armoured pods side by side between thick bent end plates
DESIGN.bulwark=K=>{K.add('hull',latheX([[0,1.2],[.4,1],[.5,.3],[.48,-.8],[.3,-1.2]],14),[0,0,0]);K.add('glass',canopyG(.7,.6,.25),[.65,.32,0]);K.pair('hull2',()=>latheX([[.1,1.35],[.34,1.1],[.4,.2],[.38,-1],[.2,-1.3]],14),[0,-.05,.95]);K.add('dark',box(.9,.16,2.6),[-.1,.1,0]);
  K.pair('hull',sd=>plate([[1.3,0],[.8,.55],[-.9,.55],[-1.4,0]],.1,.03),[0,.1,1.65],[PI/2-.35,0,0]);K.pair('hull',sd=>plate([[1.3,0],[.8,-.55],[-.9,-.55],[-1.4,0]],.1,.03),[0,.1,1.65],[PI/2+.35,0,0]);K.pair('trim',()=>box(1.8,.08,.12),[-.1,.1,1.72]);K.pair('metal',()=>cyl(.05,.05,.7,8),[1.4,-.2,.95]);
  for(const sd of [1,-1]){engine(K,[-1.3,-.05,.95*sd],.24);K.fx.push({k:'lamp',p:[.9,.1,1.7*sd],c:0xff3040,s:.5,blink:1,ph:sd})}engine(K,[-1.2,0,0],.28)};
// Compact "Lancer II": a slimmer lance with split wings that carry one long gun each
DESIGN.lancer2=K=>{K.add('hull',latheX([[0,2.5],[.14,2.2],[.32,1.4],[.44,.5],[.46,-.6],[.38,-1.5],[.28,-1.8]],16,.76,.9));K.add('glass',canopyG(1.2,.48,.32),[.5,.27,0]);K.add('hull2',plate([[-1.5,-.12],[0,-.12],[.1,.12],[-1.5,.12]],.14),[0,.4,0]);K.add('trim',plate([[2,-.08],[2,.08],[1.1,.2],[1.1,-.2]],.04,0),[0,.2,0]);
  for(const up of [1,-1])K.pair('hull',sd=>plate([[-.2,.35*sd],[-.6,1.75*sd],[-1.35,1.75*sd],[-1.45,.35*sd]],.07),[0,.05*up,0],[-.26*up,0,0]);K.pair('trim',sd=>plate([[-.45,1.2*sd],[-.56,1.55*sd],[-1.36,1.55*sd],[-1.38,1.2*sd]],.09,0),[0,.05,0],[-.26,0,0]);
  K.pair('metal',()=>cyl(.05,.04,2.1,8),[.2,.46,1.68]);K.pair('metal',()=>cyl(.05,.04,2.1,8),[.2,-.46,1.68]);for(const sd of [1,-1]){K.add('hull2',cyl(.26,.24,.9,14),[-1.35,0,.55*sd]);engine(K,[-1.85,0,.55*sd],.25);K.fx.push({k:'lamp',p:[-1.3,.5,1.7*sd],c:sd>0?0x6fff9a:0xff5050,s:.5,blink:1,ph:sd})}};
// Armada "Talon II": the arrowhead again, broader, with a pale edge, a second canopy facet and twin tail blades
DESIGN.talon2=K=>{K.add('hull',plate([[2.2,0],[.2,.75],[-1.1,1.4],[-.85,.4],[-1.15,0],[-.85,-.4],[-1.1,-1.4],[.2,-.75]],.36,.08));K.add('hull2',plate([[1.8,0],[-.9,.6],[-1,0],[-.9,-.6]],.18,.04),[0,.26,0]);K.add('glass',new THREE.SphereGeometry(.38,8,4,0,PI*2,0,PI/2),[.7,.32,0],[0,PI/8,0],[1.6,.9,1]);
  K.pair('white',sd=>plate([[2.05,.05*sd],[.18,.7*sd],[-1.02,1.32*sd],[-1.1,1.4*sd],[.2,.76*sd]],.05,0),[0,.2,0]);K.pair('hull',sd=>plate([[.1,0],[-1.2,0],[-1.7,-.8*sd],[-1,-.8*sd]],.07),[-.1,.25,.75],[PI/2-.3,0,0]);K.pair('trim',sd=>plate([[-1.02,-.72*sd],[-1.62,-.72*sd],[-1.7,-.82*sd],[-1,-.82*sd]],.08,0),[-.1,.25,.75],[PI/2-.3,0,0]);
  K.pair('metal',()=>cyl(.04,.035,1,6),[1.4,-.2,.25]);engine(K,[-1.15,.02,.32],.22);engine(K,[-1.15,.02,-.32],.22);K.fx.push({k:'lamp',p:[-1.05,.05,1.3],c:0xff3040,s:.6,blink:1},{k:'lamp',p:[-1.05,.05,-1.3],c:0xff3040,s:.6,blink:1,ph:1.5})};
for(const k in DESIGN)if(!MODELS[k])MODELS[k]=modelOf(k);
// debris: a loose field of bent plates on the footprint of the token
function debrisMesh(o){const g=new THREE.Group(),r=S3(o.r),M=facMats({hull:0x7d8698,hull2:0x596273,trim:0xb0703a,eng:0xffa24f,glass:0x223344});for(let i=0;i<16;i++){const a=i*2.4,d=r*Math.sqrt((i+.5)/16)*.92,w=r*(.16+.12*((i*7)%5)/5),m=new THREE.Mesh(new THREE.BoxGeometry(w*1.7,.14,w),M[i%4?i%2?'hull':'hull2':'trim']);m.position.set(Math.cos(a)*d,.25+.12*(i%3),Math.sin(a)*d);m.rotation.set(.25*Math.sin(i*3),a*1.7,.25*Math.cos(i*5));m.castShadow=true;g.add(m)}g.position.copy(W(o.x,o.y,.3));return g}
