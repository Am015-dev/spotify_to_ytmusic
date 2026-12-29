from PIL import Image
import numpy as np, base64, io, sys
def seam(a): return a
def b(im,q): o=io.BytesIO(); im.save(o,'WEBP',quality=q,method=6); return o.getvalue()
def j(im,q): o=io.BytesIO(); im.save(o,'JPEG',quality=q,subsampling=0,optimize=True); return o.getvalue()
def j2(im,q): o=io.BytesIO(); im.save(o,'JPEG',quality=q,optimize=True); return o.getvalue()
Z=768
d=Image.open('asphalt_02_Diffuse.jpg').convert('L').resize((Z,Z),Image.LANCZOS); n=Image.open('asphalt_02_nor_gl.jpg').convert('RGB').resize((Z,Z),Image.LANCZOS)
D=np.asarray(d).astype(float); print('asph',D.mean(),D.std(),np.percentile(D,[1,50,99]))
D=np.clip(128+(D-D.mean())*1.6,0,255); N=np.asarray(n).astype(float); print('nor std',N.std((0,1)))
N=np.clip(128+(N-127.5)*1.0,0,255)
A=Image.fromarray(np.dstack([D,N[...,0],N[...,1]]).astype('uint8'))
g=Image.open('leafy_grass_Diffuse.jpg').convert('RGB').resize((640,640),Image.LANCZOS)
a=Image.open('aerial_asphalt_01_Diffuse.jpg').convert('L').resize((640,640),Image.LANCZOS); T=np.asarray(a).astype(float); T=np.clip(128+(T-T.mean())*2.,0,255); print('arcs',T.std()); a=Image.fromarray(T.astype('uint8'))
out={'arcs':j2(a,62),'asph':j(A,62),'turf':j(g,70)}
for k,v in out.items(): print(k,len(v)//1024,'KB')
sm=open('/tmp/claude-0/s/670609979145/scratchpad/smoke.webp','rb').read()
t="/* SCANS for 89-live-city.js, made by code from three free pictures (CC0): see proof/live/SOURCES.md. asph: r = grain of old asphalt, g b = its slope, 3 m wide. arcs: 30 m of old airfield, tyre marks and joints. turf: worn lawn with leaves, 2 m wide.\n   smoke: not a scan, 4 clouds young (above) and old, worked out as a volume; r g b = lit from the left, the right, above, alpha = thickness */\nvar LC_SCAN = {"+", ".join(f"{k}: 'data:image/jpeg;base64,{base64.b64encode(v).decode()}'" for k,v in out.items())+f", smoke: 'data:image/webp;base64,{base64.b64encode(sm).decode()}'"+"};\n"
open('/home/user/spotify_to_ytmusic/games-src/overdrive-film/next/87-scans.js','w').write(t)
