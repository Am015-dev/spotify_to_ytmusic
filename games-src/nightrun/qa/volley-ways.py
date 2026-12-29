# The ways of 200 enemy shots from above and from the side, before and after (json of qa/volley-test.js).  python3 volley-ways.py <dir> <size> <out.jpg>
import sys,json
from PIL import Image,ImageDraw
d,n,out=sys.argv[1:4];W,H,h2=560,900,150;im=Image.new('RGB',(2*W+20,H+h2+30),(255,255,255));g=ImageDraw.Draw(im)
for i,w in enumerate(('before','after')):
    ways=json.load(open(f'{d}/ways-{n}-{w}.json'))[:200];ox=i*(W+20);g.rectangle((ox,24,ox+W,H),fill=(12,14,22));g.rectangle((ox,H+8,ox+W,H+h2),fill=(12,14,22))
    X=lambda x:ox+W/2+x*17;Y=lambda z:H-60-z*17.5
    g.text((ox+6,6),f'{w} ({n}): {len(ways)} shots from above. blue = foe seen at the start, white = start, red = hits, grey = passes, violet = my ship then',fill=(0,0,0))
    for s in ways:
        p=s['w'];c=(255,70,90) if s['hit'] else (130,136,160)
        if len(p)>1:g.line([(X(a),Y(b)) for a,b in p],fill=c,width=1)
        a,b=p[0];g.ellipse((X(a)-2,Y(b)-2,X(a)+2,Y(b)+2),fill=(255,255,255))
        if s['foe']:a,b=s['foe'];g.ellipse((X(a)-4,Y(b)-4,X(a)+4,Y(b)+4),outline=(70,170,255))
        a,b=s['me'];g.line((X(a)-4,Y(b),X(a)+4,Y(b)),fill=(170,90,255))
        zs=[H+h2-20-17*4,];L=lambda z:ox+30+z*11
        g.line((L(p[0][1]),zs[0],L(p[-1][1]),zs[0]),fill=c)
    g.line((ox,H+h2-20,ox+W,H+h2-20),fill=(200,170,60));g.text((ox+6,H+12),'from the side: all shots fly level, 17 m above the road (yellow)',fill=(200,200,210))
im.save(out,quality=88)
