# Builds ochre-horizon.html (one self-contained file) and x.js (all our scripts, for node --check).
import re,os,json,base64,hashlib,subprocess,sys
D=os.path.dirname(os.path.abspath(__file__))
SP=os.path.abspath(os.path.join(D,'..','..'))   # games-src
def rd(*p):return open(os.path.join(*p),encoding='utf-8').read()
subprocess.run([sys.executable,os.path.join(D,'gen-data.py')],check=True,stdout=subprocess.DEVNULL)
def face(fam,f,w):return "@font-face{font-family:'%s';font-weight:%s;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(fam,w,base64.b64encode(open(os.path.join(D,'..','fonts',f),'rb').read()).decode())
h=rd(D,'head.html').replace('/*FONTS*/',face('Righteous','righteous-400.woff2','400')+face('Space Grotesk','space-grotesk.woff2','300 700')+face('Oxanium','oxanium.woff2','200 800')).replace('/*CSS*/',rd(D,'src','table.css')+''.join(rd(SP,'shell',f) for f in ('gx-rules.css','gx-campaign.css','gx-journey.css','gx-story.css','gx-boxes.css'))+rd(D,'src','boxpage.css')+rd(D,'src','scifi.css')+rd(D,'src','journey.css')+rd(D,'src','first.css'))
J=lambda f:json.dumps(json.load(open(os.path.join(D,'..',f),encoding='utf-8')),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def script(m):
    f=m.group(1)
    if f=='campaign.json':return '<script>\nwindow.CAMPAIGN='+J('campaign.json')+';window.JSTORY='+J('journey-story.json')+';\n</script>'
    if f=='look3d.js':return '<script>\n'+rd(SP,'shell','gx-look3d.js')+'\n'+rd(D,'src',f)+'\n</script>'
    p=os.path.join(SP,'shell',f) if f.startswith('gx-') else os.path.join(D,f) if f=='scn.js' else os.path.join(D,'src',f)
    return '<script>\n'+rd(p).replace('</script','<\\/script')+'\n</script>'
# 3D is the normal look: three + the two 3D files go into games/ochre-horizon/models/planet3d.js, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js)
three=re.sub(r"^console\.warn\([^)]*\),","!",rd(SP,'node_modules','three','build','three.min.js'),count=1).strip()
look='\n;\n'.join([three]+[rd(D,'src',f) for f in ('planet3d.js','tiles3d.js')])
M3=os.path.join(SP,'..','games','ochre-horizon','models');os.makedirs(M3,exist_ok=True);open(os.path.join(M3,'planet3d.js'),'w',encoding='utf-8').write(look)
out=h+re.sub(r'<script src="([\w.-]+)"></script>',script,rd(D,'body.html')).replace('@V@',hashlib.md5(look.encode()).hexdigest()[:8])
open(os.path.join(D,'ochre-horizon.html'),'w',encoding='utf-8').write(out)
open(os.path.join(D,'x.js'),'w',encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>',out,re.S)))
print('ochre-horizon.html',len(out.encode('utf-8')),'bytes')
