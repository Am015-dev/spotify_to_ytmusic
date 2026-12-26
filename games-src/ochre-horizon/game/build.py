# Builds ochre-horizon.html (one self-contained file) and x.js (all our scripts, for node --check).
import re,os,json,base64,subprocess,sys
D=os.path.dirname(os.path.abspath(__file__))
SP=os.path.abspath(os.path.join(D,'..','..'))   # games-src
def rd(*p):return open(os.path.join(*p),encoding='utf-8').read()
subprocess.run([sys.executable,os.path.join(D,'gen-data.py')],check=True,stdout=subprocess.DEVNULL)
def face(fam,f,w):return "@font-face{font-family:'%s';font-weight:%s;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(fam,w,base64.b64encode(open(os.path.join(D,'..','fonts',f),'rb').read()).decode())
h=rd(D,'head.html').replace('/*FONTS*/',face('Righteous','righteous-400.woff2','400')+face('Space Grotesk','space-grotesk.woff2','300 700')+face('Oxanium','oxanium.woff2','200 800')).replace('/*CSS*/',rd(D,'src','table.css')+''.join(rd(SP,'shell',f) for f in ('gx-rules.css','gx-campaign.css','gx-journey.css','gx-story.css','gx-boxes.css'))+rd(D,'src','boxpage.css')+rd(D,'src','scifi.css')+rd(D,'src','journey.css'))
J=lambda f:json.dumps(json.load(open(os.path.join(D,'..',f),encoding='utf-8')),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def script(m):
    f=m.group(1)
    if f=='campaign.json':return '<script>\nwindow.CAMPAIGN='+J('campaign.json')+';window.JSTORY='+J('journey-story.json')+';\n</script>'
    p=os.path.join(SP,'shell',f) if f.startswith('gx-') else os.path.join(D,f) if f=='scn.js' else os.path.join(D,'src',f)
    return '<script>\n'+rd(p).replace('</script','<\\/script')+'\n</script>'
out=h+re.sub(r'<script src="([\w.-]+)"></script>',script,rd(D,'body.html'))
open(os.path.join(D,'ochre-horizon.html'),'w',encoding='utf-8').write(out)
open(os.path.join(D,'x.js'),'w',encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>',out,re.S)))
print('ochre-horizon.html',len(out.encode('utf-8')),'bytes')
