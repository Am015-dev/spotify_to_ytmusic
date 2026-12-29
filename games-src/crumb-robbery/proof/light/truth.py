from PIL import Image, ImageDraw
import json,numpy as np
import sys; S=sys.argv[1]+'/'
W,H=1110,1967; a=Image.frombytes('RGBA',(W,H),open(S+'raw/tc.rgba','rb').read()); t=Image.new('RGB',(W,H),(57,67,90)); t.paste(a,(0,0),a); l=Image.open(S+'live.png').convert('RGB'); m=json.load(open(S+'truth.json'))
o=Image.new('RGB',(7*250,640)); 
for i,(n,b) in enumerate(m.items()):
    x,y,w,h=b; c=(x+w*.24,y+h*.18,x+w*.80,y+h*1.02); A=np.asarray(t.crop(tuple(map(int,c))),float); B=np.asarray(l.crop(tuple(map(int,c))),float); 
    core=(int(A.shape[0]*.35),int(A.shape[0]*.9),int(A.shape[1]*.3),int(A.shape[1]*.7)); q=lambda M:M[core[0]:core[1],core[2]:core[3]].reshape(-1,3).mean(0)
    print(n,'traced',q(A).round(),'live',q(B).round(),'ratio',(q(B).mean()/q(A).mean()).round(2))
    o.paste(t.crop(tuple(map(int,c))).resize((248,316),3),(i*250,0)); o.paste(l.crop(tuple(map(int,c))).resize((248,316),3),(i*250,320))
o.save(S+'truth.png')
