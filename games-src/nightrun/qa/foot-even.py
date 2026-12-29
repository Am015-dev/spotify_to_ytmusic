"""Even run of everybody on foot, out of the bones foot-bones.js wrote: lean of hips to neck (a runner 8 to 14 degrees) and hips up and down (6 to 8 cm). Windows of .6 s at one speed, 2.4 m/s and more. python3 qa/foot-even.py <raw prefix> [<raw prefix>]"""
import sys,json,numpy as np
for T in sys.argv[1:]:
    res={}
    for bot in('fists16','good16','walk16'):
        j=json.load(open(T+'-'+bot+'.json'));a=np.fromfile(T+'-'+bot+'.bin',np.float32).reshape(-1,236)
        for i in np.unique(a[:,1]):
            r=a[a[:,1]==i];k=j['kinds'][int(r[0,2])];nk=np.array(j['skin'][k]['rig']['neck'])
            ok=np.array([j['sts'][int(q[3])] in('run','k_run','aim','s_idle','g_idle','k_idle') and q[15]>2.4 and not q[10] and q[6]<.02 for q in r])
            v=r[:,15];n=36
            for s in range(0,len(r)-n,n//2):
                w=slice(s,s+n)
                if not ok[w].all() or np.ptp(v[w])>.5 or np.ptp(r[w,8])>.1:continue
                B=r[w,20:].reshape(-1,18,3,4);h=B[:,0]@np.array([0,.98,0,1]);c=B[:,1]@np.array([*nk,1]);d=c-h;st=j['sts'][int(r[s,3])]
                res.setdefault(k+' '+st,[]).append((np.degrees(np.arctan2(d[:,0],d[:,1])).mean(),np.ptp(h[:,1])*100,v[w].mean()))
    print('build',T)
    for k,x in sorted(res.items()):x=np.array(x);print('  %-14s windows %d  lean %.0f (%.0f to %.0f)  hip up and down %.1f cm (worst %.1f)  %.1f m/s'%(k,len(x),x[:,0].mean(),x[:,0].min(),x[:,0].max(),x[:,1].mean(),x[:,1].max(),x[:,2].mean()))
