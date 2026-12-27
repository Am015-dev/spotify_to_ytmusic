import re,os,json,glob,base64
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('head.html').read();b=open('body.html').read()
T='../../../node_modules/three/build/three.min.js'
SRC={'gx-scenario.js':'../../../shell/gx-scenario.js','scn.js':'scn.js','shell.js':'../../../shell/shell.js','gx-skin.js':'../../../shell/gx-skin.js','gx-viewport.js':'../../../shell/gx-viewport.js','gx-help.js':'../../../shell/gx-help.js','gx-glb.js':'../../../shell/gx-glb.js','gx-glbsprite.js':'../../../shell/gx-glbsprite.js','gx-scenario-tutor.js':'../../../shell/gx-scenario-tutor.js','perfhud.js':'../../../perf/perfhud.js','gameaudio.js':'../../../audio/gameaudio.js','audio-data.js':'../../../audio/sunglaze/audio-data.js','gx-rules.js':'../../../shell/gx-rules.js','trystero.min.js':'../../../net/trystero.min.js','netroom.js':'../../../net/netroom.js','gx-music.js':'../../../shell/gx-music.js','gx-story.js':'../../../shell/gx-story.js','gx-boxes.js':'../../../shell/gx-boxes.js','gx-look3d.js':'../../../shell/gx-look3d.js'}
def pics():   # the words of the story, and its figures and backdrops as data addresses
    s=json.dumps(json.load(open('../../journey-story.json',encoding='utf-8')),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    return 'window.JSTORY='+s+';window.SGPIC='+json.dumps({os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('../../stage/*.webp'))})+';'
for f in ['gx-scenario.js','scn.js','shell.js','gx-viewport.js','gx-skin.js','gx-help.js','gx-scenario-tutor.js','gx-music.js','journey-data.js','perfhud.js','gameaudio.js','audio-data.js','trystero.min.js','netroom.js','three.min.js','gx-glb.js','gx-glbsprite.js','data.js','art.js','engine.js','ai.js','rules-html.js','three3d.js','sound.js','net.js','ui.js','ui8.js','ui9.js','journey-core.js','journey-map.js','gx-story.js','journey-pics.js','journey-stage.js','journey-ui.js','media.js','hlp.js','lessons.js','rival.js','first-game.js','first-stages.js','gx-rules.js','rules.js','gx-boxes.js','boxpage.js','gx-look3d.js','look3d.js']:
    tag=f'<script src="{f}"></script>';assert tag in b,f
    src=(lambda t:'!'+t[t.index('),')+2:])(open(T).read()) if f=='three.min.js' else ('window.JOURNEY='+open('../../journey.json').read().strip()+';') if f=='journey-data.js' else pics() if f=='journey-pics.js' else open(SRC.get(f,f)).read()
    b=b.replace(tag,'<script>\n'+src+'\n</script>')
h=h.replace('</head>','<style>\n'+open('../../../shell/gx-skin.css').read()+open('skin.css').read()+open('../../../shell/gx-help.css').read()+open('../../../shell/gx-tutor.css').read()+open('../../../shell/gx-scenario-tutor.css').read()+open('extra.css').read()+open('journey.css').read()+open('../../../shell/gx-rules.css').read()+open('../../../shell/gx-story.css').read()+open('../../../shell/gx-boxes.css').read()+open('boxpage.css').read()+open('first-stages.css').read()+'\n</style>\n</head>',1)
b=b.replace('</body>','<script>\n'+open('dev.js').read()+'\n</script>\n<script>\n'+open('../../../shell/gx-devreport.js').read()+'\n</script>\n</body>',1)   # dev bug notes: inert unless ?dev=1
# 3D (normal on the laptop): kit3d.js + workshop3d.js go to games/sunglaze/models/workshop3d.js, fetched only on demand (look3d.js); three.js is in the page already
w3=open('kit3d.js',encoding='utf-8').read()+'\n'+open('workshop3d.js',encoding='utf-8').read()+'\n'+open('map3d.js',encoding='utf-8').read()
open('../../../../games/sunglaze/models/workshop3d.js','w',encoding='utf-8').write(w3)
b=b.replace('@V@',__import__('hashlib').md5(w3.encode()).hexdigest()[:8])
out=h+b
out=out.replace('__GX_BUILD_MD5__',__import__('hashlib').md5(out.encode('utf-8')).hexdigest())
open('../sunglaze.html','w').write(out)
js='\n'.join(x for x in re.findall(r'<script>(.*?)</script>',out,re.S) if not x.startswith('\n!'))
open('x.js','w').write(js)
print(len(out))
