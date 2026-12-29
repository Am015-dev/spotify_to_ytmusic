import re,sys,json
THREE_PATH='../node_modules/three/build/three.min.js'
SRC={'gx-boxes.js':'../shell/gx-boxes.js','gx-rules.js':'../shell/gx-rules.js','gx-scenario.js':'../shell/gx-scenario.js','gx-skin.js':'../shell/gx-skin.js','shell.js':'../shell/shell.js','perfhud.js':'../perf/perfhud.js','gameaudio.js':'../audio/gameaudio.js','audio-data.js':'../audio/nebula/audio-data.js','trystero.min.js':'../net/trystero.min.js','netroom.js':'../net/netroom.js','gx-campaign.js':'../shell/gx-campaign.js','gx-journey.js':'../shell/gx-journey.js','gx-story.js':'../shell/gx-story.js','gx-glb.js':'../shell/gx-glb.js','gx-viewport.js':'../shell/gx-viewport.js','gx-help.js':'../shell/gx-help.js','gx-tutor.js':'../shell/gx-tutor.js','gx-music.js':'../shell/gx-music.js','gx-scenario-tutor.js':'../shell/gx-scenario-tutor.js'}
h=open('head.html').read()
b=open('body.html').read()
h=h.replace('<link rel="stylesheet" href="shell.css">','<style>\n'+open('../shell/shell.css').read()+'\n</style>')
h=h.replace('<link rel="stylesheet" href="polish.css">','<style>\n'+open('polish.css').read()+'\n</style>')
h=h.replace('</head>','<style>\n'+open('phone.css').read()+'\n'+open('board.css').read()+'\n'+open('../shell/gx-skin.css').read()+'\n'+open('skin.css').read()+'\n'+open('../shell/gx-campaign.css').read()+'\n'+open('../shell/gx-journey.css').read()+'\n'+open('../shell/gx-story.css').read()+'\n'+open('journey.css').read()+'\n'+open('../shell/gx-help.css').read()+'\n'+open('../shell/gx-rules.css').read()+'\n'+open('../shell/gx-tutor.css').read()+'\n'+open('../shell/gx-scenario-tutor.css').read()+'\n'+open('table.css').read()+'\n'+open('../shell/gx-boxes.css').read()+'\n'+open('boxpage.css').read()+'\n'+open('campaign.css').read()+'\n'+open('first.css').read()+'\n</style>\n</head>')
for f in ['gx-scenario.js','scn.js','gx-skin.js','perfhud.js','gameaudio.js','audio-data.js','trystero.min.js','netroom.js','three.min.js','gx-glb.js','geo.js','data.js','hooks.js','exp.js','boxes.js','box-x14.js','box-x16.js','box-x17.js','box-x18.js','box-x19.js','box-x21.js','box-x22.js','box-x23.js','box-x24.js','box-x25.js','box-x5.js','box-wreck.js','box-x6.js','box-x11.js','box-x15.js','box-x20.js','huge.js','huge-cards.js','engine.js','ai.js','missions.js','mission-kit.js','mission-raids.js','mission-hunts.js','mission-huge.js','mission-supply.js','mission-frigate.js','mission-raider.js','mission-brood.js','mission-three.js','mission-trade.js','campaigns.js','sound.js','film-space.js','film-lamps.js','film-deep.js','three3d.js','hulls.js','hulls-late.js','film-plates.js','film-hulls.js','film-ships.js','film-act.js','film-blast.js','film-near.js','net.js','shell.js','gx-viewport.js','gx-help.js','gx-tutor.js','gx-music.js','story.js','guide.js','flow.js','setup-ui.js','mission-view.js','gx-boxes.js','boxpage.js','ui.js','ui-ph.js','gx-journey.js','gx-campaign.js','gx-story.js','place.js','journey.js','camp.js','media.js','board.js','campaign-view.js','brief.js','hlp.js','lore.js','tutor.js','gx-scenario-tutor.js','lessons.js','first.js','gx-rules.js','rules.js']:
    tag=f'<script src="{f}"></script>'
    if tag not in b: continue
    if f=='journey.js':b=b.replace(tag,''.join('<script>\nwindow.'+k+' = '+json.dumps(json.load(open(n,encoding='utf-8')),separators=(',',':'),ensure_ascii=False).replace('</','<\\/')+';\n</script>\n' for k,n in (('CAMPAIGN','campaign.json'),('JSTORY','journey-story.json')))+tag)
    src=(lambda t:'!'+t[t.index('),')+2:])(open(THREE_PATH).read()) if f=='three.min.js' else open(SRC.get(f,f)).read()
    b=b.replace(tag,'<script>\n'+src+'\n</script>')
b=b.replace('</body>','<script>\n'+open('dev.js').read()+'\n</script>\n<script>\n'+open('../shell/gx-devreport.js').read()+'\n</script>\n</body>',1)   # dev bug notes: inert unless ?dev=1
if '<script>\n'+open('film-hulls.js').read() in b:   # the hulls made in Blender (blender/all.sh), inside the page
    import base64; b=b.replace('<script>\n'+open('film-hulls.js').read(),'<script>\nwindow.XWHULLS="'+base64.b64encode(open('media/hulls.bin','rb').read()).decode()+'";\n</script>\n<script>\n'+open('film-hulls.js').read(),1)
if '<script>\n'+open('film-blast.js').read() in b:   # the burst worked out by blender/fire.py
    import base64; b=b.replace('<script>\n'+open('film-blast.js').read(),'<script>\nwindow.XWFIRE="'+base64.b64encode(open('media/fire.bin','rb').read()).decode()+'";\n</script>\n<script>\n'+open('film-blast.js').read(),1)
out=h+b
open('nebula.html','w').write(out)
js='\n'.join(x for x in re.findall(r'<script>(.*?)</script>',out,re.S) if not x.lstrip().startswith('!function'))
open('x.js','w').write(js)
print(len(out))
