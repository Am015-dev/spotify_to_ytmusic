# Cuts the painted portraits out of their sea-green ground (needs opencv-python-headless). python3 cut.py <folder for the pngs>
import sys,os,cv2,numpy as np
from PIL import Image
M=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../../games/tidewake/media/camp-%s.webp')
# rects of the figure: x0,y0,x1,y1 (of 256)
R=dict(vey=(18,2,254,255),osk=(12,4,238,255),wick=(28,20,212,250),harrow=(20,8,226,246),sabel=(4,0,254,255),ysolde=(10,0,242,255))
out=[]
for k,r in R.items():
    im=cv2.cvtColor(np.array(Image.open(M%k).convert('RGB')),cv2.COLOR_RGB2BGR);im=cv2.resize(im,(512,512),interpolation=cv2.INTER_LANCZOS4)
    m=np.zeros((512,512),np.uint8);x0,y0,x1,y1=[2*v for v in r]
    m[:]=0;b=np.zeros((1,65));f=np.zeros((1,65));cv2.setRNGSeed(3)
    cv2.grabCut(im,m,(x0,y0,x1-x0,y1-y0),b,f,8,cv2.GC_INIT_WITH_RECT)
    # surely inside: a column under the head
    e=dict(wick=440,harrow=440).get(k,500);m[260:e,190:320]=np.where(m[260:e,190:320]==0,0,1)
    if k=='ysolde':
        for X0,Y0,X1,Y1 in [(0,0,55,290),(0,0,95,95),(0,0,140,30),(60,185,150,270),(330,0,512,30),(365,0,512,280),(345,190,400,280)]:m[Y0:Y1,X0:X1]=0
    cv2.grabCut(im,m,None,b,f,4,cv2.GC_INIT_WITH_MASK)
    a=((m==1)|(m==3)).astype(np.uint8)
    n,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
    inv=1-a;n,l,s,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,n):
        if s[i,4]<1500:a[l==i]=1
    a=cv2.morphologyEx(a*255,cv2.MORPH_OPEN,np.ones((5,5)));a=cv2.erode(a,np.ones((3,3)));a=cv2.GaussianBlur(a,(5,5),0)
    rgb=cv2.cvtColor(im,cv2.COLOR_BGR2RGB);o=np.dstack([rgb,a]);Image.fromarray(o).save(sys.argv[1]+f'/{k}.png');out.append(Image.fromarray(o))
