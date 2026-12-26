# usage: ttscut.py mod.bin "<text in deck path>" <out folder>  -> one picture per 8 cards (4 x 2), full size, numbered; pictures stay outside the repo
import sys,re,os,subprocess,struct,json,io
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tts-decks.py')).read().split('d=json.loads')[0]
b=None;exec(src)
d=json.loads(b) if b[:1]==b'{' else doc(0)[0]
from PIL import Image,ImageDraw
want,out=sys.argv[2],sys.argv[3];os.makedirs(out,exist_ok=True);C={}
def sheet(u):
    if u not in C:
        v=re.sub(r'^http:','https:',u.replace('cloud-3.steamusercontent.com','cdn.steamusercontent.com'));f=os.path.join(out,'..','sheet-'+re.sub(r'\W','',u)[-24:]+'.img')
        if not os.path.exists(f): subprocess.run(['curl','-sL','-m','40','-o',f,v],check=True)
        C[u]=Image.open(f).convert('RGB')
    return C[u]
n=0
def walk(o,path):
    global n
    nn=(o.get('Nickname') or '').strip();p=path+[nn] if nn else path
    if o.get('CustomDeck') and o.get('Name','').startswith('Deck'):
        if want in ' / '.join(p):
            n+=1;ids=o['DeckIDs'];cs=[]
            for x in ids:
                c=o['CustomDeck'][str(x//100)];w,h=int(c['NumWidth']),int(c['NumHeight']);im=sheet(c['FaceURL']);k=x%100;W,H=im.width/w,im.height/h
                cs.append(im.crop((int(k%w*W),int(k//w*H),int((k%w+1)*W),int((k//w+1)*H))))
            for a in range(0,len(cs),8):
                g=cs[a:a+8];W,H=g[0].size;s=Image.new('RGB',(4*W,2*H+0),'white')
                for i,x in enumerate(g):s.paste(x.resize((W,H)),(i%4*W,i//4*H))
                s.save(f'{out}/deck{n}-{a+1:03d}.jpg',quality=88)
            print('deck',n,' / '.join(p),len(ids))
        return
    for x in (o.get('ContainedObjects') or []): walk(x,p)
for x in d.get('ObjectStates',[]):walk(x,[])
