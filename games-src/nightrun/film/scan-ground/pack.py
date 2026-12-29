#!/usr/bin/env python3
"""Photo materials for the street on foot: originals (2k, OUTSIDE the repo) -> two small pictures a material.
   python3 pack.py <folder of originals, made as <name>_<c|n|r|a|h>.<jpg|png>> [size]     writes <name>-c.webp (colour) and <name>-n.webp (top half: slope x, slope y, rough; bottom half: height, gaps)
   All sources: polyhaven.com/a/<name>, CC0 (SOURCES.md)."""
import sys,os,glob
from PIL import Image
import numpy as np
SRC=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 1024;HERE=os.path.dirname(os.path.abspath(__file__))
# order = the layer in the shader (scan-ground.js LAYERS); q = quality of colour, slopes
M=[('asphalt_02',62,58),('asphalt_01',60,56),('concrete_pavement_02',64,60),('brick_wall_10',66,66),('damaged_plaster',66,66),('rough_plasterbrick_05',62,60),('concrete_wall_007',62,58),('rusted_shutter',68,68),('rusty_metal_02',62,56),('green_metal_rust',60,56),('weathered_planks',64,62)]
def rd(n,k,mode):
    a=Image.open(glob.glob(f'{SRC}/{n}_{k}.*')[0])
    if a.mode.startswith('I'):a=Image.fromarray((np.asarray(a).astype(np.float32)/257).clip(0,255).astype(np.uint8))
    return a.convert(mode).resize((N,N),Image.LANCZOS)
tot=0
for n,qc,qn in M:
    rd(n,'c','RGB').save(f'{HERE}/{n}-c.webp',quality=qc,method=6)
    s=np.asarray(rd(n,'n','RGB'));r=np.asarray(rd(n,'r','L'));a=np.asarray(rd(n,'a','L'));h=np.asarray(rd(n,'h','L')).astype(np.float32)
    lo,hi=np.percentile(h,[.5,99.5]);h=((h-lo)/max(hi-lo,1)*255).clip(0,255).astype(np.uint8)
    top=np.dstack([s[...,0],s[...,1],r]);bot=np.dstack([h,a,h])
    Image.fromarray(np.vstack([top,bot])).save(f'{HERE}/{n}-n.webp',quality=qn,method=6)
    b=[os.path.getsize(f'{HERE}/{n}-{k}.webp') for k in 'cn'];tot+=sum(b);print(n,*[v//1024 for v in b],'KB')
print('all',tot//1024,'KB')
