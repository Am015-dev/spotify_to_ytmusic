import re,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
h=open('head.html').read();b=open('body.html').read()
T='../../../node_modules/three/build/three.min.js'
SRC={'gx-stage-end.js':'../../../shell/gx-stage-end.js','gx-scenario.js':'../../../shell/gx-scenario.js','scn.js':'scn.js','shell.js':'../../../shell/shell.js','gx-skin.js':'../../../shell/gx-skin.js','gx-viewport.js':'../../../shell/gx-viewport.js','gx-help.js':'../../../shell/gx-help.js','gx-glb.js':'../../../shell/gx-glb.js','gx-glbsprite.js':'../../../shell/gx-glbsprite.js','gx-scenario-tutor.js':'../../../shell/gx-scenario-tutor.js','gx-campaign.js':'../../../shell/gx-campaign.js','perfhud.js':'../../../perf/perfhud.js','gameaudio.js':'../../../audio/gameaudio.js','audio-data.js':'../../../audio/sunglaze/audio-data.js','trystero.min.js':'../../../net/trystero.min.js','netroom.js':'../../../net/netroom.js','gx-music.js':'../../../shell/gx-music.js'}
for f in ['gx-scenario.js','scn.js','shell.js','gx-viewport.js','gx-skin.js','gx-help.js','gx-scenario-tutor.js','gx-music.js','gx-campaign.js','campaign-data.js','perfhud.js','gameaudio.js','audio-data.js','trystero.min.js','netroom.js','three.min.js','gx-glb.js','gx-glbsprite.js','data.js','art.js','engine.js','ai.js','rules-html.js','three3d.js','sound.js','net.js','ui.js','ui8.js','ui9.js','campaign.js','quest-data.js','quest-core.js','gx-stage-end.js','quest-ui.js','media.js','hlp.js','lessons.js','rival.js']:
    tag=f'<script src="{f}"></script>';assert tag in b,f
    src=(lambda t:'!'+t[t.index('),')+2:])(open(T).read()) if f=='three.min.js' else ('window.CAMPAIGN='+open('../../campaign.json').read().strip()+';') if f=='campaign-data.js' else ('window.QUEST_TABLE='+open('../../quest-levels.json').read().strip()+';') if f=='quest-data.js' else open(SRC.get(f,f)).read()
    b=b.replace(tag,'<script>\n'+src+'\n</script>')
h=h.replace('</head>','<style>\n'+open('../../../shell/gx-skin.css').read()+open('skin.css').read()+open('../../../shell/gx-campaign.css').read()+open('../../../shell/gx-help.css').read()+open('../../../shell/gx-tutor.css').read()+open('../../../shell/gx-scenario-tutor.css').read()+open('extra.css').read()+open('quest.css').read()+open('../../../shell/gx-stage-end.css').read()+'\n</style>\n</head>',1)  # the shared story-campaign screens
b=b.replace('</body>','<script>\n'+open('dev.js').read()+'\n</script>\n<script>\n'+open('../../../shell/gx-devreport.js').read()+'\n</script>\n</body>',1)   # dev bug notes: inert unless ?dev=1
out=h+b
out=out.replace('__GX_BUILD_MD5__',__import__('hashlib').md5(out.encode('utf-8')).hexdigest())
open('../sunglaze.html','w').write(out)
js='\n'.join(x for x in re.findall(r'<script>(.*?)</script>',out,re.S) if not x.startswith('\n!'))
open('x.js','w').write(js)
print(len(out))
