import re,json

def art_have():   # the card paintings the live page can load
    import os
    return 'const ART_HAVE='+repr(sorted(f[:-5] for f in os.listdir('../../games/shipwreck-isle/art') if f.endswith('.webp')))+';\n'

def exp_have():   # painted pictures of the added boxes; without a file the game shows its own drawing
    import os
    return 'const EXP_HAVE='+repr(sorted(f[:-5] for f in os.listdir('../../games/shipwreck-isle/media') if f.startswith('exp-') and f.endswith('.webp')))+',expPic=(n,d)=>EXP_HAVE.includes("exp-"+n)?"media/exp-"+n+".webp":d;\n'

def audio_js():
    # sound effects stay embedded; the songs are separate files in games/shipwreck-isle/music/ (GA fetches them when first wanted)
    t=open(SRC['audio-data.js']).read();t=t[:t.index('},music:{')]
    names=[s+'-'+v for s in ('tavern','main','fight','victory','defeat','tavern-short') for v in 'ab']
    return t+'},music:{'+','.join('"%s":"url:music/%s.mp3"'%(n,n) for n in names)+'}};\n'
h=open('head.html').read();b=open('body.html').read()
SRC={'gx-scenario.js':'../shell/gx-scenario.js','gx-rules.js':'../shell/gx-rules.js','gx-boxes.js':'../shell/gx-boxes.js','gx-campaign.js':'../shell/gx-campaign.js','gx-journey.js':'../shell/gx-journey.js','gx-story.js':'../shell/gx-story.js','perfhud.js':'../perf/perfhud.js','gameaudio.js':'../audio/gameaudio.js','audio-data.js':'../audio/shipwreck/audio-data.js','trystero.min.js':'../net/trystero.min.js','netroom.js':'../net/netroom.js'}
def src(f):
    if f=='campaign-data.js': return 'window.CAMPAIGN=%s;window.JSTORY=%s;'%tuple(json.dumps(json.load(open(x)),ensure_ascii=False,separators=(',',':')) for x in ('campaign.json','journey-story.json'))
    if f=='audio-data.js': return audio_js()
    if f=='look3d.js': return open('../shell/gx-look3d.js').read()+'\n'+open(f).read().replace('@V@',__import__('hashlib').md5(L3.encode()).hexdigest()[:8])
    return (art_have()+exp_have() if f=='extras.js' else '')+open(SRC.get(f,f)).read()
# 3D is the normal look on the laptop: three.js and the two 3D files as one lazy file in games/shipwreck-isle/models/, fetched through GXL3 (shell/gx-look3d.js + look3d.js)
L3=re.sub(r'^console\.warn\([^)]*\),','!',open('../node_modules/three/build/three.min.js').read(),count=1).strip()+'\n;\n'+open('land3d.js').read()+'\n;\n'+open('isle3d.js').read()
open('../../games/shipwreck-isle/models/isle3d.js','w').write(L3)
b=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+src(m.group(1))+'\n</script>',b)
h=h.replace('</head>','<style>\n'+open('../shell/gx-campaign.css').read()+open('../shell/gx-journey.css').read()+open('../shell/gx-story.css').read()+open('journey.css').read()+open('table.css').read()+open('first-stages.css').read()+open('../shell/gx-rules.css').read()+open('../shell/gx-boxes.css').read()+open('boxpage.css').read()+'\n</style>\n</head>',1)
b=b.replace('</body>','<script>\n'+open('dev.js').read()+'\n</script>\n<script>\n'+open('../shell/gx-devreport.js').read()+'\n</script>\n</body>',1)   # dev bug notes: inert unless ?dev=1
out=h+b
out=out.replace('__GX_BUILD_MD5__',__import__('hashlib').md5(out.encode('utf-8')).hexdigest())
open('shipwreck.html','w').write(out)
js='\n'.join(x for x in re.findall(r'<script>(.*?)</script>',out,re.S))
open('x.js','w').write(js)
print(len(out))
