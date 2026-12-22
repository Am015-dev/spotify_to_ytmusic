# Builds ochre-horizon.html (one self-contained file) and x.js (all our scripts, for node --check).
import re,os,base64,subprocess,sys
D=os.path.dirname(os.path.abspath(__file__))
SP=os.path.abspath(os.path.join(D,'..','..'))   # games-src
def rd(*p):return open(os.path.join(*p),encoding='utf-8').read()
subprocess.run([sys.executable,os.path.join(D,'gen-data.py')],check=True,stdout=subprocess.DEVNULL)
def face(fam,f,w):return "@font-face{font-family:'%s';font-weight:%s;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(fam,w,base64.b64encode(open(os.path.join(D,'..','fonts',f),'rb').read()).decode())
h=rd(D,'head.html').replace('/*FONTS*/',face('Righteous','righteous-400.woff2','400')+face('Space Grotesk','space-grotesk.woff2','300 700')).replace('/*CSS*/',rd(D,'src','table.css')+rd(SP,'shell','gx-rules.css'))
def script(m):
    f=m.group(1);p=os.path.join(SP,'shell',f) if f.startswith('gx-') else os.path.join(D,f) if f=='scn.js' else os.path.join(D,'src',f)
    return '<script>\n'+rd(p).replace('</script','<\\/script')+'\n</script>'
out=h+re.sub(r'<script src="([\w.-]+)"></script>',script,rd(D,'body.html'))
open(os.path.join(D,'ochre-horizon.html'),'w',encoding='utf-8').write(out)
open(os.path.join(D,'x.js'),'w',encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>',out,re.S)))
print('ochre-horizon.html',len(out.encode('utf-8')),'bytes')
