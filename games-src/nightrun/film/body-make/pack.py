"""python3 pack.py : all finished men into ../street-body-men.js (small numbers + his drawing as a picture)
FLAT men (FLAT below): no drawing at all; every part takes ONE flat colour from a 64x64 palette, and no outline shell.
grunt and gunner are packed as before."""
import sys,importlib
from men import *
from patch import atlas,med
from PIL import Image,ImageDraw
FLAT=set()   # the per-man switch, off until finished: {'kai','rusher'} (kai packs; rusher still lacks a hair colour)
MAT={'cloth':0,'leather':1,'hard':2,'skin':3,'hair':4,'rubber':5,'metal':6};NOHULL={'neck','nose','browR','browL','earR','earL','hair','head','cheekR','cheekL'}
# which flat colour a part takes (names without the side letter)
PART={'arm':'coat','trunk':'coat','collar':'coat','cowl':'coat','hood':'hood','hair':'hair','elbow':'coat','leg':'pants','pelvis':'pants','pad':'pants','shaft':'boot','foot':'boot','sole':'sole','holster':'boot','goggle':'boot','pack':'pack','pocket':'pack','strap':'pack','phone':'pack','phoneband':'pack','band':'band','head':'skin','neck':'skin','nose':'skin','brow':'skin','ear':'skin','cheek':'skin','hand':'skin','thumb':'skin','weapon':'metal'}
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def flat(B,V,o):
    """one colour a part: the median of his sheet (cols), or o['flat'] for what his sheet does not show"""
    C={k:(med(V,r) if len(r)==4 else A(r,float)) for k,r in o['cols'].items()};C.setdefault('hair',C['hood']);C.setdefault('sole',C['boot']);C.setdefault('metal',A((150,156,162),float))
    C.update({k:A(v,float) for k,v in o.get('flat',{}).items()})
    base=np.char.rstrip(np.array(B.names).astype(str),'RL')
    for b in base:
        if b not in PART:raise KeyError('no flat colour for part '+b)
    pk=[PART[b] for b in base];ks=sorted(set(pk));assert len(ks)<=64,ks;cell={k:i for i,k in enumerate(ks)}
    im=Image.new('RGB',(64,64));d=ImageDraw.Draw(im);cen={}
    for k,i in cell.items():
        x0,y0=(i%8)*8,(i//8)*8;d.rectangle([x0,y0,x0+7,y0+7],fill=tuple(int(round(x)) for x in C[k]));cen[k]=(x0+4,y0+4)
    P=np.array([cen[k] for k in pk],float);uv=np.repeat(P[B.part][:,None,:],3,1)
    return uv,im,A([64.,64.])
def pack(who):
    B,V,o=getattr(importlib.import_module(who),who)();nm=np.array(B.names)[B.part]
    if who in FLAT:uv,T,sz=flat(B,V,o);iou=float('nan');M=np.array([MAT[m] for m in B.mat],np.uint8)
    else:uv,use,iou,_,_=paint(B,V,o);T,sz=atlas(V,o,who);M=np.array([MAT[m]+(0 if n in NOHULL else 16) for m,n in zip(B.mat,nm)],np.uint8)
    f=io.BytesIO();T.save(f,'WEBP',quality=88,method=6)
    U=np.clip(np.round(uv/sz*65535),0,65535).astype(np.uint16);key=np.concatenate([B.t.reshape(-1,1),U.reshape(-1,2)],1);C,I=np.unique(key,axis=0,return_inverse=True)
    P=np.round(B.v[:,:3]*16000).astype(np.int16);W=np.stack([B.v[:,3],B.v[:,4],np.round(B.v[:,5]*255)],1).astype(np.uint8)
    t=len(B.t)+int((M>15).sum());print(who,'overlap %.3f'%iou,'triangles',t,'corners',len(C))
    assert t<=12000 if who in FLAT else t<15000,t
    return dict(g=int('weapon' in o),f=int(who in FLAT),p=b64(P),w=b64(W),c=b64(C.astype(np.uint16)),i=b64(I.reshape(-1).astype(np.uint16)),m=b64(M),t='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode())
if __name__=='__main__':
    who=sys.argv[1:] or ['kai','rusher','grunt','gunner'];js='''// Kai, the knife man, the grunt and the gunman as solid bodies, measured from the owner's own sheets; made by body-make/pack.py (never by hand). What makes them a body for the card: street-figs-glsl.js.
window.STREETBODY=Object.assign(window.STREETBODY||{},{
'''+',\n'.join(k+':'+json.dumps(pack(k),separators=(',',':')) for k in who)+'});\n';open(os.path.dirname(os.path.abspath(__file__))+'/../street-body-men.js','w').write(js);print(len(js)//1024,'KB')
