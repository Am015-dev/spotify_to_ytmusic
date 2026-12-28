import sys
from PIL import Image
d,out=sys.argv[1:3]
for n,cw,ch in(('phone',300,652),('pc',640,358)):
    rows=[]
    for w in('before','after'):
        try: rows.append([Image.open(f'{d}/hit-{n}-{w}-{k}.png').convert('RGB') for k in range(6)])
        except FileNotFoundError: pass
    if not rows: continue
    cols=6 if n=='phone' else 3; per=6//cols
    im=Image.new('RGB',(cols*(cw+4),len(rows)*per*(ch+4)+(len(rows)-1)*14),(255,255,255))
    for r,row in enumerate(rows):
        for k,f in enumerate(row): im.paste(f.resize((cw,ch),Image.LANCZOS),((k%cols)*(cw+4),r*(per*(ch+4)+14)+(k//cols)*(ch+4)))
    im.save(f'{out}/hit-{n}.jpg',quality=86)
