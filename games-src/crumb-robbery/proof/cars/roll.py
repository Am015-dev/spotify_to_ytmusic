# moving track over the still picture: same place? mean colour difference inside the moving dots, per length
import json; from PIL import Image; import numpy as np
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../real/pics/'
for n in ('','c3/','c5/','c6/'):
    for k in ('phone','laptop'):
        s=Image.open(D+n+k+'-set.webp').convert('RGBA'); R=json.load(open(D+n+k+'-roll.json')); r=Image.open(D+n+k+'-roll.webp').convert('RGBA').crop((0,0,R['w'],R['h'])); w,h=s.size; a=R['at']
        r=r.resize((round(a[2]*w),round(a[3]*h))); o=Image.new('RGBA',s.size); o.paste(r,(round(a[0]*w),round(a[1]*h))); m=np.asarray(o)[...,3]>200
        print(n or '4   ',k,'stretch %.3f'%((a[2]*w/R['w'])/(a[3]*h/R['h'])),'diff %.1f'%abs(np.asarray(s).astype(int)-np.asarray(o))[m][:,:3].mean())
