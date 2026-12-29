#!/usr/bin/env python3
"""surf-check.py <folder of the references, OUTSIDE the repo> <folder of ours>: how far the made surfaces are from free photographs.
References: <name>_diff|nor_gl|rough.jpg, 1k (REF below, with metres of one tile). Ours: N=1024 node world-shoot.js <folder> concrete:dump=concrete ...
Both are measured over the same stretch: detail and slope in waves of 0.6 m down to 1 cm. Error = mean distance in the logarithm (0 = equal, .10 = about 10 percent)."""
import sys,os,numpy as np
from PIL import Image
REF={'concrete':([('concrete_wall_006',2),('dirty_concrete',3),('concrete_wall_008',2)],6),'plaster':([('plastered_wall_04',3.2),('grey_plaster',1),('worn_plaster_wall',2)],6),'paint':([('blue_metal_plate',2),('green_metal_rust',1)],4.8),
 'rust':([('rust_coarse_01',2.2),('rusty_metal_03',1)],2.6),'slabs':([('concrete_pavement',1.8),('concrete_pavers_02',2)],3),'shutter':([('painted_metal_shutter',2),('worn_shutter',1.37)],1.6)}
W=[.64,.32,.16,.08,.04,.02,.0125]
def lin(a): a=a/255.; return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def bands(x,m):
    n=x.shape[0];k=np.fft.fftfreq(n)*n/m;f=np.hypot(*np.meshgrid(k,k));P=abs(np.fft.fft2(x-x.mean()))**2/n**4;return np.array([np.sqrt(P[(f>=1/a)&(f<1/b)].sum()) for a,b in zip(W,W[1:])])
def measure(p,m,e):
    o=lambda k:np.asarray(Image.open(p+'_'+k+e).convert('RGB')).astype(float);c=lin(o('diff'));s=o('nor_gl')/127.5-1;L=c@[.2126,.7152,.0722];return dict(lum=L.mean(),hue=c.mean((0,1))/L.mean(),detail=bands(np.log(L+.004),m),slope=np.hypot(bands(s[...,0],m),bands(s[...,1],m)),rough=o('rough')[...,0].mean()/255)
R,O=sys.argv[1:3];D=lambda a,b:float(np.mean(abs(np.log((np.asarray(a)+.004)/(np.asarray(b)+.004)))));tot=[]
for k,(refs,m) in REF.items():
    q=[measure(os.path.join(R,n),t,'.jpg') for n,t in refs];r={j:np.exp(np.mean([np.log(np.asarray(x[j])+1e-6) for x in q],0)) for j in q[0]};o=measure(os.path.join(O,k),m,'.png');e={j:D(o[j],r[j]) for j in r}
    tot.append(np.mean(list(e.values())));print('%-9s'%k,' '.join('%s %.2f'%x for x in e.items()),'| all %.2f'%tot[-1]);f=lambda v:' '.join('%.3f'%x for x in np.atleast_1d(v))
    for j in r: print('     %-7s ref %s   ours %s'%(j,f(r[j]),f(o[j])))
print('mean %.2f'%np.mean(tot))
