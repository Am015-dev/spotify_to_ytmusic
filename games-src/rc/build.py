import re

def art_have():
    import os
    return 'const ART_HAVE='+repr(sorted(f[:-5] for f in os.listdir('art') if f.endswith('.webp')))+';\n'

def audio_js():
    # sound effects stay embedded; the songs are separate files in games/shipwreck-isle/music/ (GA fetches them when first wanted)
    t=open(SRC['audio-data.js']).read();t=t[:t.index('},music:{')]
    names=[s+'-'+v for s in ('tavern','main','fight','victory','defeat','tavern-short') for v in 'ab']
    return t+'},music:{'+','.join('"%s":"url:music/%s.mp3"'%(n,n) for n in names)+'}};\n'
h=open('head.html').read();b=open('body.html').read()
T='../node_modules/three/build/three.min.js'
SRC={'gx-scenario.js':'../shell/gx-scenario.js','scn.js':'scn.js','shell.js':'../shell/shell.js','gx-viewport.js':'../shell/gx-viewport.js','gx-skin.js':'../shell/gx-skin.js','gx-help.js':'../shell/gx-help.js','gx-glb.js':'../shell/gx-glb.js','gx-tutor.js':'../shell/gx-tutor.js','gx-campaign.js':'../shell/gx-campaign.js','perfhud.js':'../perf/perfhud.js','gameaudio.js':'../audio/gameaudio.js','audio-data.js':'../audio/shipwreck/audio-data.js','trystero.min.js':'../net/trystero.min.js','netroom.js':'../net/netroom.js'}  # the shared speed tool and the shared audio player + this game's samples
for f in ['gx-scenario.js','scn.js','shell.js','gx-viewport.js','gx-skin.js','gx-help.js','gx-tutor.js','gx-campaign.js','campaign-data.js','perfhud.js','trystero.min.js','netroom.js','three.min.js','gx-glb.js','data-gen.js','data.js','cards-ev.js','cards-adv.js','text.js','rules-html.js','engine.js','phases.js','scen.js','moves.js','ai.js','flavor.js','story.js','flow.js','advisor.js','plan-ui.js','three3d.js','gameaudio.js','audio-data.js','sound.js','net.js','ph.js','ui.js','extras.js','bf.js','hlp.js','tutor.js','campaign.js','mat.js']:
    tag=f'<script src="{f}"></script>';assert tag in b,f
    src=(lambda t:'!'+t[t.index('),')+2:])(open(T).read()) if f=='three.min.js' else ('window.CAMPAIGN='+open('campaign.json').read().strip()+';') if f=='campaign-data.js' else audio_js() if f=='audio-data.js' else art_have()+open('extras.js').read() if f=='extras.js' else open(SRC.get(f,f)).read()
    b=b.replace(tag,'<script>\n'+src+'\n</script>')
h=h.replace('</head>','<style>\n'+open('../shell/gx-skin.css').read()+open('skin.css').read()+open('../shell/gx-campaign.css').read()+open('../shell/gx-help.css').read()+open('../shell/gx-tutor.css').read()+open('mat.css').read()+'\n</style>\n</head>',1)  # the shared story-campaign screens
b=b.replace('</body>','<script>\n'+open('dev.js').read()+'\n</script>\n<script>\n'+open('../shell/gx-devreport.js').read()+'\n</script>\n</body>',1)   # dev bug notes: inert unless ?dev=1
out=h+b
out=out.replace('__GX_BUILD_MD5__',__import__('hashlib').md5(out.encode('utf-8')).hexdigest())
open('shipwreck.html','w').write(out)
js='\n'.join(x for x in re.findall(r'<script>(.*?)</script>',out,re.S) if not x.startswith('\n!'))
open('x.js','w').write(js)
print(len(out))
