#!/usr/bin/env python3
"""Scans of the flight street: originals (2k, OUTSIDE the repo) -> data/.   python3 pack-scan.py <folder of originals, <name>_<c|n|r|a|h>.jpg> <folder of unpacked decals> <folder of models>
<name>-c.webp colour; <name>-n.webp top half slope x, slope y, rough, bottom half height, gaps: the same packing as ../film/scan-ground/pack.py. marks.webp: r, g = water that ran down (two pictures), b = broken road. Sources: data/SOURCES.md"""
import sys,os,glob
from PIL import Image
import numpy as np
SRC,DEC,MOD=sys.argv[1:4];N=1024;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'data')
def rd(n,k,m): return np.asarray(Image.open(f'{SRC}/{n}_{k}.jpg').convert(m).resize((N,N),Image.LANCZOS))
for n,qc,qn in [('aerial_asphalt_01',70,40),('concrete_wall_006',64,60),('worn_plaster_wall',66,62),('factory_brick',62,56)]:
    Image.fromarray(rd(n,'c','RGB')).save(f'{OUT}/{n}-c.webp',quality=qc,method=6)
    if n!='aerial_asphalt_01':
        s,r,a,h=rd(n,'n','RGB'),rd(n,'r','L'),rd(n,'a','L'),rd(n,'h','L').astype(float);lo,hi=np.percentile(h,[.5,99.5]);h=((h-lo)/max(hi-lo,1)*255).clip(0,255).astype(np.uint8)
        Image.fromarray(np.vstack([np.dstack([s[...,0],s[...,1],r]),np.dstack([h,a,h])])).save(f'{OUT}/{n}-n.webp',quality=qn,method=6)
def dec(n,k): return np.asarray(Image.open(glob.glob(f'{DEC}/{n}/*_{k}.jpg')[0]).convert('L').resize((N,N),Image.LANCZOS)).astype(float)
def leak(n): r=dec(n,'Roughness');return ((np.median(r)-r)/np.median(r)*255).clip(0,255)
Image.fromarray(np.dstack([leak('Leaking016A'),leak('Leaking017A'),dec('AsphaltDamageSet001','Opacity')]).astype(np.uint8)).save(f'{OUT}/marks.webp',quality=70,method=6)
b='concrete_road_barrier';p=lambda k:np.asarray(Image.open(f'{MOD}/{b}/textures/{b}_{k}_1k.jpg').convert('RGB').resize((512,512),Image.LANCZOS))
Image.fromarray(p('diff')).save(f'{OUT}/p-{b}-c.webp',quality=74,method=6);s,a=p('nor_gl'),p('arm');Image.fromarray(np.vstack([np.dstack([s[...,0],s[...,1],a[...,1]]),np.dstack([a[...,2],a[...,0],a[...,2]])])).save(f'{OUT}/p-{b}-n.webp',quality=70,method=6)
for f in sorted(os.listdir(OUT)): print(f,os.path.getsize(f'{OUT}/{f}')>>10,'KB')
