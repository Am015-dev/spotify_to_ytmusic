"""python3 pack_real.py : Kai and the three men into ../street-people-a.js and -b.js, with the marks for wear and dirt. A man without a *_real.py yet comes from people.py."""
import sys,json,base64,os,importlib.util
from multiprocessing import Pool
import numpy as np
import people,real
from sheet import SRC
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();B1=lambda a,k=255:np.clip(np.round(a*k),0,255).astype(np.uint8);HERE=os.path.dirname(os.path.abspath(__file__))
MAX=dict(kai=25000)
def make(who):return importlib.import_module(SRC[who]).__dict__[who]() if importlib.util.find_spec(SRC[who]) else people.MEN[who]()
def small(m):
    """points in the order of their first use; a corner = how far back the point lies (255 = two more bytes say it)"""
    at=np.full(len(m.V),-1);k=0;ix=[]
    for i in m.T.reshape(-1):
        if at[i]<0:at[i]=k;ix.append(0);k+=1
        else:d=int(k-at[i]);ix+=[d] if d<255 else [255,d&255,d>>8]
    o=np.argsort(np.where(at<0,1<<30,at),kind='stable')[:k];B=m.B[o];run=[]
    for c in m.C[o]:
        if run and run[-1][0]==int(c):run[-1][1]+=1
        else:run.append([int(c),1])
    return dict(v=2,g=1,n=len(m.T),p=b64(np.round(m.V[o]*16000).astype('<i2')),q=b64(np.round(m.NN[o]*127).astype(np.int8)),w=b64(np.stack([B[:,0],B[:,1],np.round(B[:,2]*255)],1).astype(np.uint8)),o=b64(B1(m.paint[o],160)),e=b64(B1(m.edge[o])),h=b64(B1(m.gap[o])),c=sum(run,[]),l=[[*c,k] for c,k in m.pal],i=b64(np.array(ix,np.uint8)))
def one(who):m=real.marks(make(who));assert len(m.T)<=MAX.get(who,18000),(who,len(m.T));assert np.abs(m.V).max()<2.04;return who,len(m.T),json.dumps(small(m),separators=(',',':'))
READ='''// STREETGLSL.MARKS = 1 (set by the material that reads them): the colour comes plain; without it the hollows are painted into the colour as before.
// Marks at every point, places 10 and 11 of the 16 numbers (B.x, B.y in FIGV): edge 0..1 = paint and cloth worn off here, gap 0..1 = fold, seam, joint: dirt, dark, no shine.
window.STREETMARKS=B=>{const v=STREETFIGS.flat(B),U=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),I=U(B.i),E=U(B.e),H=U(B.h),plain=STREETGLSL.MARKS;for(let i=0,k=0,o=0;o<v.length;o+=16){let d=I[i++];if(d===255){d=I[i]+256*I[i+1];i+=2;}const q=d?k-d:k++;v[o+10]=E[q]/255;v[o+11]=H[q]/255;if(!plain){const f=Math.pow(1-.82*v[o+11],.75);for(let j=6;j<9;j++)v[o+j]*=f;}}return STREETFAR(v);};
// The same body with half the triangles for shadow, mirror and the distance: points closer than 30 mm become one. It lies behind the near one in the same buffer: n points near, then nf points far.
window.STREETFAR=v=>{const n=v.length/16,at=new Map(),id=new Int32Array(n),f=[];for(let i=0,o=0;i<n;i++,o+=16){const g=.030,k=Math.round(v[o]/g)+','+Math.round(v[o+1]/g)+','+Math.round(v[o+2]/g)+','+v[o+9]+','+(v[o+14]>.5?v[o+12]:v[o+13]);let q=at.get(k);if(q===undefined)at.set(k,q=i);id[i]=q;}
 for(let i=0;i<n;i+=3){const a=id[i],b=id[i+1],c=id[i+2];if(a!==b&&b!==c&&a!==c)f.push(a,b,c);}const w=new Float32Array(v.length+f.length*16);w.set(v);f.forEach((q,i)=>w.set(v.subarray(q*16,q*16+16),v.length+i*16));return{v:w,n,nf:f.length};};
'''
if __name__=='__main__':
    with Pool(4) as p:R={w:(n,j) for w,n,j in p.imap(one,SRC)}
    for fn,men in(('a',('kai','rusher')),('b',('grunt','gunner'))):
        js="// The men of the street as smooth solid bodies; made by body-make/pack_real.py (never by hand). Only with ?shot=1.\n"+(READ if fn=='a' else '')+"if(/[?&]shot=1/.test(location.search)){const B=window.STREETBODY=window.STREETBODY||{};\n"+'\n'.join("B.%s=(d=>lib=>Object.assign(STREETMARKS(d),{o:lib.T.%s,rig:lib.rigOf(lib.T.%s)}))(%s);"%(w,w,w,R[w][1]) for w in men)+"\n}\n"
        open(HERE+'/../street-people-'+fn+'.js','w').write(js);print(fn,len(js)//1024,'KB',{w:R[w][0] for w in men})
