# Strips of qa/weapon-strip.js in one sheet: python3 qa/weapon-strip.py <dir> <out.jpg> <width of one picture> <row> [<row> ...]   row = tag-level, one line each; crop=x0,y0,x1,y1 as shares of the picture
import sys
from PIL import Image,ImageDraw
d,out,w=sys.argv[1],sys.argv[2],int(sys.argv[3]);rows=[a for a in sys.argv[4:] if '=' not in a];c=[float(v) for v in next((a[5:] for a in sys.argv if a.startswith('crop=')),'0,0,1,1').split(',')]
import glob
R=[]
for r in rows:
    l=[]
    for k in range(len(glob.glob(f'{d}/{r}-*.png'))):
        i=Image.open(f'{d}/{r}-{k}.png').convert('RGB');W,H=i.size;i=i.crop((int(c[0]*W),int(c[1]*H),int(c[2]*W),int(c[3]*H)));l.append(i.resize((w,round(w*i.height/i.width)),Image.LANCZOS))
    R.append((r,l))
h=R[0][1][0].height;im=Image.new('RGB',(max(len(l) for _,l in R)*(w+4),len(R)*(h+18)),(0,0,0));g=ImageDraw.Draw(im)
for y,(r,l) in enumerate(R):
    g.text((4,y*(h+18)+3),r,fill=(255,255,255))
    for x,i in enumerate(l):im.paste(i,(x*(w+4),y*(h+18)+16))
im.save(out,quality=88)
