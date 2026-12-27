# Builds thornbound.html (single self-contained file) and x.js (all scripts, for node --check). Kit is read-only.
import re,os
D=os.path.dirname(os.path.abspath(__file__));S=os.path.join(D,'src');SP=os.path.abspath(os.path.join(D,'..','..'))
rd=lambda p:open(p,encoding='utf-8').read()
open(os.path.join(S,'ui.js'),'w',encoding='utf-8').write(''.join(rd(os.path.join(S,'ui%d.js'%i)) for i in range(1,16)))
ai=os.path.join(S,'ai.js')
SRC={'gx-scenario.js':SP+'/shell/gx-scenario.js','scn.js':D+'/scn.js','shell.js':SP+'/shell/shell.js','gx-viewport.js':SP+'/shell/gx-viewport.js','gx-help.js':SP+'/shell/gx-help.js','gx-tutor.js':SP+'/shell/gx-tutor.js','gx-scenario-tutor.js':SP+'/shell/gx-scenario-tutor.js','lessons.js':D+'/lessons.js','gx-skin.js':SP+'/shell/gx-skin.js','gx-glb-boot.js':SP+'/shell/gx-glb-boot.js','perfhud.js':SP+'/perf/perfhud.js','kit.js':SP+'/thornbound/kit/kit.js','cards.js':SP+'/thornbound/kit/cards.js','gameaudio.js':SP+'/audio/gameaudio.js','audio-data.js':SP+'/audio/thornbound/audio-data.js',
 'data.js':S+'/data.js','solo-data.js':S+'/solo-data.js','x1-data.js':S+'/x1-data.js','engine.js':S+'/engine.js','solo.js':S+'/solo.js','x1.js':S+'/x1.js','x1-ferry.js':S+'/x1-ferry.js','x1-light.js':S+'/x1-light.js','x1-table.js':S+'/x1-table.js','x1-kc.js':S+'/x1-kc.js','art-data.js':None,'table-sense.js':S+'/table-sense.js','captions.js':S+'/captions.js','ai.js':ai if os.path.exists(ai) else None,'trystero.min.js':SP+'/net/trystero.min.js','netroom.js':SP+'/net/netroom.js','netstrip.js':S+'/netstrip.js','net.js':S+'/net.js','ui.js':S+'/ui.js','story.js':S+'/story.js','turnstrip.js':S+'/turnstrip.js','gx-journey.js':SP+'/shell/gx-journey.js','gx-campaign.js':SP+'/shell/gx-campaign.js','campaign.js':None,'journey-rules.js':S+'/journey-rules.js','folk.js':S+'/folk.js','place.js':S+'/place.js','scenes.js':S+'/scenes.js','gx-story.js':SP+'/shell/gx-story.js','journey-story.js':None,'gx-rules.js':SP+'/shell/gx-rules.js','rules.js':S+'/rules.js','gx-boxes.js':SP+'/shell/gx-boxes.js','boxpage.js':S+'/boxpage.js','look3d.js':S+'/look3d.js'}
import json,base64
def art_js():
    A=os.path.join(SP,'thornbound','art');man=json.load(open(A+'/manifest.json',encoding='utf-8'))
    out={k:'data:image/webp;base64,'+base64.b64encode(open(os.path.join(A,v+'.webp'),'rb').read()).decode() for k,v in man['items'].items() if os.path.exists(os.path.join(A,v+'.webp'))}
    for f in ('gilded','heath','lantern','choir'):
        fp=os.path.join(A,'basic-%s.webp'%f)
        if os.path.exists(fp): out['basic-'+f]='data:image/webp;base64,'+base64.b64encode(open(fp,'rb').read()).decode()
    return 'var TB_ART = '+json.dumps(out,separators=(',',':'))+';'
h=rd(S+'/head.html').replace('/*SHELL_CSS*/',rd(SP+'/shell/shell.css'));h=h.replace('</style>',rd(SP+'/shell/gx-skin.css')+rd(D+'/skin.css')+rd(SP+'/shell/gx-campaign.css')+rd(SP+'/shell/gx-journey.css')+rd(SP+'/shell/gx-story.css')+rd(D+'/journey.css')+rd(SP+'/shell/gx-help.css')+rd(SP+'/shell/gx-tutor.css')+rd(SP+'/shell/gx-scenario-tutor.css')+rd(SP+'/shell/gx-rules.css')+rd(SP+'/shell/gx-boxes.css')+rd(S+'/boxpage.css')+'</style>',1);body=rd(S+'/body.html')
for f,p in SRC.items():
    tag='<script src="%s"></script>'%f;assert tag in body,f
    src=rd(p).replace('</script','<\\/script') if p else (art_js() if f=='art-data.js' else 'window.CAMPAIGN = '+__import__('json').dumps(__import__('json').load(open(SP+'/thornbound/campaign.json',encoding='utf-8')),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';' if f=='campaign.js' else 'window.JSTORY = '+__import__('json').dumps(__import__('json').load(open(SP+'/thornbound/journey-story.json',encoding='utf-8')),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';' if f=='journey-story.js' else '/* ai.js not present yet */')
    if f=='look3d.js':src=rd(SP+'/shell/gx-look3d.js')+'\n'+src   # the shared decision (GXL3) goes in front of it
    body=body.replace(tag,'<script>\n'+src+'\n</script>')
body=body.replace('</body>','<script>\n'+rd(S+'/dev.js')+'\n</script>\n<script>\n'+rd(SP+'/shell/gx-devreport.js')+'\n</script>\n</body>',1)   # dev bug notes: inert unless ?dev=1
out=h+body
# 3D is the normal look: three.js and the 3D kingdom in one lazy file, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js). It is written to games/thornbound/models/, which goes out with the page
M3=os.path.join(SP,'..','games','thornbound','models');os.makedirs(M3,exist_ok=True);three=rd(os.path.join(SP,'node_modules','three','build','three.min.js'));three='!'+three[three.index('),')+2:]   # without its console note, as in the other games
k3='\n;\n'.join([three]+[rd(S+'/'+f) for f in ('realm3d.js','kingdom3d.js')])+'\n';open(os.path.join(M3,'kingdom3d.js'),'w',encoding='utf-8').write(k3);out=out.replace('@K3@',__import__('hashlib').md5(k3.encode('utf-8')).hexdigest()[:8])
out=out.replace('__GX_BUILD_MD5__',__import__('hashlib').md5(out.encode('utf-8')).hexdigest())
open(D+'/thornbound.html','w',encoding='utf-8').write(out)
open(D+'/x.js','w',encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>',out,re.S)))
print('thornbound.html',len(out.encode()),'bytes',('(with ai.js)' if p else ''))
