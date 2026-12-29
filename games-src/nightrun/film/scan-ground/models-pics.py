#!/usr/bin/env python3
"""Pictures of the scanned things: <folder of models> -> p-<name>-c.webp (colour), p-<name>-n.webp (top: slope x, slope y, rough; bottom: metal, gaps). 512 wide. See models.mjs"""
import sys,os,glob
from PIL import Image
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));N=512;tot=0
for n,k in [('wooden_crate_01','wooden_crate_01'),('trashbag','trashbag'),('exterior_aircon_unit','exterior_aircon_unit_rusted_01'),('metal_trash_can','metal_trash_can_rust'),('fire_hydrant','fire_hydrant_aged'),('utility_box_02','utility_box_02'),('cardboard_box_01','cardboard_box_01'),('plastic_crate_02','plastic_crate_02')]:
    r=lambda s:np.asarray(Image.open(glob.glob(f'{sys.argv[1]}/{n}/textures/{k}_{s}_1k.*')[0]).convert('RGB').resize((N,N),Image.LANCZOS))
    Image.fromarray(r('diff')).save(f'{H}/p-{n}-c.webp',quality=74,method=6)
    s,a=r('nor_gl'),r('arm');Image.fromarray(np.vstack([np.dstack([s[...,0],s[...,1],a[...,1]]),np.dstack([a[...,2],a[...,0],a[...,2]])])).save(f'{H}/p-{n}-n.webp',quality=70,method=6)
    b=sum(os.path.getsize(f'{H}/p-{n}-{c}.webp') for c in 'cn');tot+=b;print(n,b>>10,'KB')
print('all',tot>>10,'KB')
