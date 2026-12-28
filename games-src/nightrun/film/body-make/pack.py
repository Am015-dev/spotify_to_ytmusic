"""python3 pack.py : all finished men into ../street-body-men.js (small numbers + his drawing as a picture)"""
import sys,importlib
from men import *
from patch import atlas
MAT={'cloth':0,'leather':1,'hard':2,'skin':3,'hair':4,'rubber':5,'metal':6};NOHULL={'neck','nose','browR','browL','earR','earL','hair','head','cheekR','cheekL'}
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def pack(who):
    B,V,o=getattr(importlib.import_module(who),who)();uv,use,iou,_,_=paint(B,V,o);T,sz=atlas(V,o,who);f=io.BytesIO();T.save(f,'WEBP',quality=88,method=6)
    U=np.clip(np.round(uv/sz*65535),0,65535).astype(np.uint16);key=np.concatenate([B.t.reshape(-1,1),U.reshape(-1,2)],1);C,I=np.unique(key,axis=0,return_inverse=True)
    P=np.round(B.v[:,:3]*16000).astype(np.int16);W=np.stack([B.v[:,3],B.v[:,4],np.round(B.v[:,5]*255)],1).astype(np.uint8);nm=np.array(B.names)[B.part];M=np.array([MAT[m]+(0 if n in NOHULL else 16) for m,n in zip(B.mat,nm)],np.uint8)
    t=len(B.t)+int((M>15).sum());print(who,'overlap %.3f'%iou,'triangles',t,'corners',len(C));assert t<15000,t
    return dict(g=int('weapon' in o),p=b64(P),w=b64(W),c=b64(C.astype(np.uint16)),i=b64(I.reshape(-1).astype(np.uint16)),m=b64(M),t='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode())
if __name__=='__main__':
    who=sys.argv[1:] or ['kai','rusher','grunt','gunner'];js='''// Kai, the knife man, the grunt and the gunman as solid bodies, measured from the owner's own sheets; made by body-make/pack.py (never by hand). What makes them a body for the card: street-figs-glsl.js.
window.STREETBODY=Object.assign(window.STREETBODY||{},{
'''+',\n'.join(k+':'+json.dumps(pack(k),separators=(',',':')) for k in who)+'});\n';open(os.path.dirname(os.path.abspath(__file__))+'/../street-body-men.js','w').write(js);print(len(js)//1024,'KB')
