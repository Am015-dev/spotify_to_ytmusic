"""One proof sheet of a big foe: python3 qa/body-sheet.py <keys.jsonl> <kind> <close.png> <game.png> <x0,y0,x1,y1 of him in game.png> <out.jpg> [act:frame,...]
Top: the owner's frames. Middle: our body in the same pose and size. Bottom: the real street, close, and at game size beside his drawing at the same height."""
import sys,json,subprocess,os,tempfile
from PIL import Image,ImageDraw
H=os.path.dirname(os.path.abspath(__file__));keys,kind,close,game,box,out=sys.argv[1:7];want=[w.split(':') for w in sys.argv[7].split(',')] if len(sys.argv)>7 else None
L=[json.loads(l) for l in open(keys)];L=[j for j in L if j['k']==kind]
if want:L=[next(j for j in L if j['act']==a and j['fr']==int(f)) for a,f in want]
t=tempfile.mkdtemp();open(t+'/l','w').write('\n'.join(map(json.dumps,L)));subprocess.check_call(['node',H+'/body-big.js','cmp',t+'/l',t+'/c.png'])
c=Image.open(t+'/c.png').convert('RGB');c=c.crop((0,0,c.width,c.height*2//3));W=1700;c=c.resize((W,round(c.height*W/c.width)),3)
a=Image.open(close).convert('RGB');a=a.resize((1130,round(a.height*1130/a.width)),3);g=Image.open(game).convert('RGB');x0,y0,x1,y1=map(int,box.split(','))
who=L[0]['who'];act='idle' if os.path.exists(f'{H}/../../anims/mainhattan-nightrun/sheets/{who}/idle-strip.json') else {'ninja':'block'}.get(who,'run');p=f'{H}/../../anims/mainhattan-nightrun/sheets/{who}/{act}-strip';J=json.load(open(p+'.json'));s=Image.open(p+'.webp').convert('RGBA').crop((0,0,J['w'],J['h']));s=s.resize((round(s.width*(y1-y0)/s.height),y1-y0),1).transpose(0)
m=(x0+x1)//2;v=g.crop((m-140,max(0,y1-250),m+140,max(0,y1-250)+300));q=Image.new('RGB',(560,300),(40,42,50));q.paste(v,(280,0));q.paste(s,(140-s.width//2,250-s.height+2),s)
b=Image.new('RGB',(W,c.height+a.height+8),(20,20,24));b.paste(c,(0,0));b.paste(a,(0,c.height+8));b.paste(q,(1140,c.height+8));d=ImageDraw.Draw(b)
for x,y,w in((8,6,'his frames'),(8,c.height//2+4,'our body, same pose and size'),(8,c.height+14,'ours in the real street, close'),(1148,c.height+14,'his drawing'),(1428,c.height+14,'ours, at game size')):d.text((x,y),w,fill=(255,235,120))
b.save(out,quality=88)
