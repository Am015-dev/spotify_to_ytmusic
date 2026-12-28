# Two pictures side by side with a name on each. usage: pair.py out.jpg "name" a.jpg "name" b.jpg ... [height]
import sys
from PIL import Image,ImageDraw,ImageFont
a=sys.argv[1:];H=int(a.pop()) if a[-1].isdigit() else 768;out=a.pop(0);P=[(a[i],Image.open(a[i+1]).convert('RGB')) for i in range(0,len(a),2)]
P=[(n,i.resize((round(i.width*H/i.height),H),Image.LANCZOS)) for n,i in P];w=Image.new('RGB',(sum(i.width+12 for _,i in P)-12,H+34),(12,14,22));d=ImageDraw.Draw(w);f=ImageFont.load_default(22);x=0
for n,i in P:d.text((x+8,4),n,fill=(240,240,240),font=f);w.paste(i,(x,34));x+=i.width+12
w.save(out,quality=84)
