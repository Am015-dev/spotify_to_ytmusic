import os as _os
_ROOT=_os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'..','..','..'))+'/'   # repo root from this file, so a worktree builds its own code
import re,sys,os
P=_ROOT+'games-src/nightrun/parts/'
IDX={f:r for r,_,fs in os.walk(P) for f in fs}   # basename -> folder (parts/<module>/<file>); names are unique across folders, build order below is unchanged
rd=lambda n:open(os.path.join(IDX[n],n),encoding='utf8').read()
import json as _json
_LIC=_json.dumps('Motion code: cab-9-chase; plated ships after space-battle; both Ez Jones, MIT\nPeople of the street: Microsoft Rocketbox avatar library, Copyright (c) 2020 Microsoft, MIT (same licence text), changed\n\n'+open(_ROOT+'.claude/skills/film-look/code/LICENSE-cab-9-chase',encoding='utf8').read().replace('\n\n','\0').replace('\n',' ').replace('\0','\n\n'))
_rd0=rd;rd=lambda n:_rd0(n).replace('__LICENCE__',_LIC) if n=='c.js' else _rd0(n)
def rep(s,a,b,cnt=1):
    assert s.count(a)>=1,('missing',a[:60])
    return s.replace(a,b) if cnt==0 else s.replace(a,b,cnt)
bg=rd('bg.js'); dr=rd('draw.js'); b=rd('b.js')   # (the old string patches are baked into bg.js and draw.js)
# ART.ANIM (parts/art.js): every strip sheet in media/anim as [frames,fps,w,h,anchorX,anchorY,body] (bosses and on-foot actors keep the bottom-centre anchor, everything else is centred), smoothing.json, and sprite-calib.json (make-sprite-calib.py)
FOOTWHO=set('kai grunt gunman shield bruiser knife sniper drone turret mech warden jetpack hound flamer ninja medic'.split())   # on-foot actors keep the bottom-centre anchor (feet)
def _anim():
    import json
    R=_ROOT+'';md=R+'games/mainhattan-nightrun/media/anim/';sd=R+'games-src/anims/mainhattan-nightrun/sheets/';s={}
    for who in sorted(os.listdir(md)):
        for f in sorted(os.listdir(md+who)):
            if not f.endswith('-strip.webp'):continue
            j=json.load(open(sd+who+'/'+f[:-5]+'.json',encoding='utf8'));ax,ay=j['anchor'] if who.startswith('boss-') or who in FOOTWHO else (j['w']/2,j['h']/2)
            s[who+'/'+f[:-11]]=[j['frames'],j['fps'],j['w'],j['h'],ax,ay,j.get('body') or 0]   # [6] body: px of the standing height (sheets json), 0 = none
    sm=json.load(open(sd+'smoothing.json',encoding='utf8'));sm.pop('_note',None)
    return json.dumps({'s':s,'sm':sm,'c':json.load(open(R+'games-src/nightrun/sprite-calib.json',encoding='utf8'))},separators=(',',':'))
ANIM=_anim()
# bg patches
# (the beat pulse no longer flashes the backdrop: it lives on the screen edges and the ship ring, see parts/fx.js)
# draw patches
# the film look (../film): plain scripts of their own before the game; FLEET's actor-models-*.js go in before actor.js, its other actor-*.js after it
_FD=_ROOT+'games-src/nightrun/film/';_fs=sorted(f for f in os.listdir(_FD) if f.endswith('.js'))
_fs=[f for f in _fs if not re.search(r'-(film|shoot|shots|sheet|stand|test|check|rec)\.js$',f)]   # stand-ins, sheets and tests stay out
_FF=['city-glsl.js','city-build.js','city.js'];_FF+=[f for f in _fs if f.startswith('city-') and f not in _FF]+['actor-motion.js','actor-models.js'];_FF+=[f for f in _fs if f.startswith('actor-models-')]+['actor.js','actor-fleet.js'];_FF+=[f for f in _fs if f.startswith('actor-') and f not in _FF]
_FF+=['street-cars-data.js','street-cars.js','street-build.js','street.js','street-game.js','street-world.js']   # the street levels in the film look
_FF+=['still-world.js','still-glsl.js','still.js','plated-ships.js','avenue-arms.js','avenue-game.js']   # ?sky=avenue: runs only with the switch
_FF+=['street-motion-data.js','street-blow-data.js','street-clip-data.js','avenue-street-cast.js','street-rag.js','street-keys-men.js','avenue-street-world.js','avenue-street-glsl.js','street-body-men.js','street-people-a.js','street-people-b.js','street-big-guard.js','street-big-heavy.js','street-big-bigheavy.js','street-big-sninja.js','street-big-shound.js','street-body-big.js','street-keys-big.js','street-figs-glsl.js','street-impact.js','street-set.js','avenue-street.js','street-drawn.js']   # ?street=new&sky=avenue: the first street as one 3D world
_FF.insert(_FF.index('avenue-game.js'),'avenue-shots.js')   # ?shots=2
_FF.insert(_FF.index('avenue-game.js'),'avenue-torn-data.js')   # ?shot=1: the inside of a torn wing, from Blender (film/torn/torn.py)
_FF.insert(_FF.index('avenue-game.js'),'avenue-parts.js')   # ?shot=1: a hit takes a wing off a foe
_FF.insert(_FF.index('avenue-game.js'),'avenue-events.js')   # ?shot=1: rings, mirror, transport
_FF.insert(_FF.index('street-set.js'),'street-cars-fire.js');_FF.insert(_FF.index('street-set.js'),'street-cars-solid.js')   # ?shot=1: burnt car, lamps, barrier
_FF.insert(_FF.index('avenue-game.js'),'avenue-real.js')   # ?shot=1: walls, road, ship, fire with real surfaces
_FF.insert(_FF.index('avenue-game.js'),'avenue-hull-glsl.js')   # shader texts of avenue-game.js: hulls, shots, smoke
_FF.insert(_FF.index('plated-ships.js')+1,'my-ship.js')   # ?sky=live: my ship from Blender (live/ship/)
_FF.insert(_FF.index('avenue-street.js'),'street-real-glsl.js')   # ?shot=1: one material language, the fire as a lamp
_FF.insert(_FF.index('avenue-street.js'),'fit/ground/ground.js');_FF.insert(_FF.index('avenue-street.js'),'scan-ground/scan-ground.js');_FF.insert(_FF.index('avenue-street.js'),'scan-ground/props.js')   # ?shot=1: photo surfaces, ?scan=0 = without
_FF.insert(_FF.index('avenue-street.js'),'fit/skin/skin-glsl.js');_FF.insert(_FF.index('avenue-street.js'),'scan/ram.js');_FF.insert(_FF.index('avenue-street.js'),'scan/scan.js')   # ?shot=1: scanned people; their data goes into scan/ beside the page
for _f in('measures','head','cloth','garments','people','hook'):_FF.insert(_FF.index('avenue-street.js'),'fit/people/'+_f+'.js')   # ?shot=1&fit=1: people built by code, no data beside the page
FILMJS='<script>\n'+open(_ROOT+'games-src/nightrun/live/game.js',encoding='utf8').read()+'\n'+''.join(open(_FD+f,encoding='utf8').read()+'\n' for f in _FF)+'</script>\n'
assert FILMJS.count('</script')==1
out=rd('head.html')+FILMJS+rd('a.js')+"\n"+rd('songs.js')+"\n"+bg+"\n"+b+"\n"+dr+"\n"+rd('garage.js')+"\n"+rd('shop.js')+"\n"+rd('fx.js')+"\n"+rd('power.js')+"\n"+rd('story.js')+"\n"+rd('map.js')+"\n"+rd('athens.js')+"\n"+rd('dir.js')+"\n"+rd('paths.js')+"\n"+rd('upgrades.js')+"\n"+rd('up2.js')+"\n"+rd('perks2.js')+"\n"+rd('strategy.js')+"\n"+rd('art.js').replace('__ANIM__',ANIM)+"\n"+rd('ai.js')+"\n"+rd('meta.js')+"\n"+rd('ret.js')+"\n"+rd('fxwave.js')+"\n"+rd('arthooks.js')+"\n"+rd('flavor.js')+"\n"+rd('footart.js')+"\n"+rd('footen.js')+"\n"+rd('foot.js')+"\n"+rd('footstage.js')+"\n"+rd('streetlook.js')+"\n"+rd('footq.js')+"\n"+rd('leak.js')+"\n"+rd('zoo.js')+"\n"+rd('formations.js')+"\n"+rd('stagescripts.js')+"\n"+rd('remix.js')+"\n"+rd('variants.js')+"\n"+rd('scale.js')+"\n"+rd('powerups.js')+"\n"+rd('flow.js')+"\n"+rd('musicpack.js')+"\n"+rd('storydata.js')+"\n"+rd('tale.js')+"\n"+rd('stats.js')+"\n"+rd('feedback.js')+"\n"+rd('lab.js')+"\n"+rd('labassets.js')+"\n"+rd('labfull.js')+"\n"+rd('shapes.js')+"\n"+rd('hud.js')+"\n"+rd('uikit.js').replace('__BOSSANIM__',open(_ROOT+'games/mainhattan-nightrun/media/anim-boss.json').read().replace('\n','').replace(' ',''))+"\n"+rd('lagfix.js')+"\n"+rd('g.js')+"\n"+rd('wpx.js')+"\n"+rd('fair.js')+"\n"+rd('hard.js')+"\n"+rd('react.js')+"\n"+rd('armour.js')+"\n"+rd('reward.js')+"\n"+rd('choices.js')+"\n"+rd('bossmoves.js')+"\n"+rd('bossvis.js')+"\n"+rd('powlevels.js')+"\n"+rd('abilities.js')+"\n"+rd('forge.js')+"\n"+rd('inventory.js')+"\n"+rd('forgeui.js')+"\n"+rd('forgeone.js')+"\n"+rd('counter.js')+"\n"+rd('timing.js')+"\n"+rd('visible.js')+"\n"+rd('grit.js')+"\n"+rd('density.js')+"\n"+rd('bossplay.js')+"\n"+rd('rules.js')+"\n"+rd('novelty.js')+"\n"+rd("anticamp.js")+"\n"+rd("holdline.js")+"\n"+rd("pacing.js")+"\n"+rd("bite.js")+"\n"+rd('flankers.js')+"\n"+rd('foeart.js')+"\n"+rd('fleet.js')+"\n"+rd('endramp.js')+"\n"+rd('bandclear.js')+"\n"+rd('legend.js')+"\n"+rd('h.js')+"\n"+rd('fun.js')+"\n"+rd('tut.js')+"\n"+rd('lessons.js')+"\n"+rd('saga.js')+"\n"+rd('title.js')+"\n"+rd('cp.js')+"\n"+rd('fs.js')+"\n"+rd('readable.js')+"\n"+rd('legible.js')+"\n"+rd('arsenal.js')+"\n"+rd('abup.js')+"\n"+rd('zonehint.js')+"\n"+rd('econfit.js')+"\n"+rd('comfort.js')+"\n"+rd('classes.js')+"\n"+rd('saves.js')+"\n"+rd('stamp.js')+"\n"+rd('polish.js')+"\n"+rd('diet.js')+"\n"+rd('mix.js')+"\n"+rd('hub.js')+"\n"+rd('layout.js')+"\n"+rd('school.js')+"\n"+rd('schoolfull.js')+"\n"+rd('tidy.js')+"\n"+rd('menufix.js')+"\n"+rd('explain.js')+"\n"+rd('calm.js')+"\n"+rd('waves.js')+"\n"+rd('nocaps.js')+"\n"+rd('c.js')
PARTS_EXTRA=[]   # new parts: append one line PARTS_EXTRA.append('<file>.js') below; they go in just before c.js (the game start)
PARTS_EXTRA.append('slice.js')
PARTS_EXTRA.append('puremusic.js')
PARTS_EXTRA.append('soundlab.js')
PARTS_EXTRA.append('footsfx.js')
PARTS_EXTRA.append('flysfx.js')
PARTS_EXTRA.append('cleanlook.js')
PARTS_EXTRA.append('street2.js')
PARTS_EXTRA.append('steadysong.js')
PARTS_EXTRA.append('snappy.js')
PARTS_EXTRA.append('lazyart.js')
PARTS_EXTRA.append('artfix.js')
PARTS_EXTRA.append('ui2.js')
PARTS_EXTRA.append('bossfix.js')
PARTS_EXTRA.append('streetfeel.js')
PARTS_EXTRA.append('alive.js')
PARTS_EXTRA.append('hangar2.js')
PARTS_EXTRA.append('footlab.js')
PARTS_EXTRA.append('street3.js')
PARTS_EXTRA.append('hangar3.js')
PARTS_EXTRA.append('footview.js')
PARTS_EXTRA.append('lab2.js')
PARTS_EXTRA.append('lab3.js')
PARTS_EXTRA.append('streethard.js')
PARTS_EXTRA.append('preload.js')
PARTS_EXTRA.append('focus.js')
PARTS_EXTRA.append('stage1fun.js')
PARTS_EXTRA.append('streetboss.js')
PARTS_EXTRA.append('streetfoe.js')
PARTS_EXTRA.append('multhud.js')
PARTS_EXTRA.append('streetcombo.js')
PARTS_EXTRA.append('streetmelee.js')
PARTS_EXTRA.append('streetdodge.js')
PARTS_EXTRA.append('streetreach.js')
PARTS_EXTRA.append('streetguard.js')
PARTS_EXTRA.append('streetcircle.js')
PARTS_EXTRA.append('streetblend.js')
PARTS_EXTRA.append('film.js')
PARTS_EXTRA.append('volley.js')
PARTS_EXTRA.append('pure.js')
PARTS_EXTRA.append('purefoot.js')
PARTS_EXTRA.append('way-new.js')
PARTS_EXTRA.append('room.js')
PARTS_EXTRA.append('people-new.js')
PARTS_EXTRA.append('pureboss.js')
PARTS_EXTRA.append('library.js')
PARTS_EXTRA.append('world-new.js')
PARTS_EXTRA.append('fights.js')
PARTS_EXTRA.append('armline.js')
PARTS_EXTRA.append('events.js')
PARTS_EXTRA.append('forms.js')
PARTS_EXTRA.append('guns.js')
out=out[:out.rindex(rd('c.js'))]+''.join(rd(p)+"\n" for p in PARTS_EXTRA)+rd('c.js')
for _k,_f in(('@@DASHPIC@@','dash'),('@@EMPPIC@@','emp')):out=out.replace(_k,'data:image/webp;base64,'+__import__('base64').b64encode(open(_ROOT+'games/mainhattan-nightrun/media/ui-'+_f+'-icon.webp','rb').read()).decode())   # film.js: pictures of the new flight's buttons
OUT=os.environ.get('NR_OUT',_ROOT+'games/mainhattan-nightrun/index.html')   # NR_OUT=<file> builds somewhere else (tests); default is the deploy path
import hashlib,datetime
_h=hashlib.sha1(out.encode('utf8')).hexdigest()[:10]   # the stamp is filled in AFTER hashing, so it is the same hash that names the service worker caches
out=out.replace('__STAMP__',_h+' '+datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC'))
open(OUT,'w',encoding='utf8').write(out)
import glob,shutil;_SG=os.path.join(os.path.dirname(os.path.abspath(OUT)),'scan-ground');os.makedirs(_SG,exist_ok=True)
for _f in glob.glob(_FD+'scan-ground/*.webp')+[_FD+'scan-ground/props.bin']+[_FD+'scan-ground/SOURCES.md']:shutil.copy(_f,_SG)   # the photos lie beside the page
_LV=os.path.join(os.path.dirname(os.path.abspath(OUT)),'live');shutil.copytree(_ROOT+'games-src/nightrun/live',_LV,dirs_exist_ok=True,ignore=lambda d,fs:[f for f in fs if re.search(r'\.(py|cpp|sh|html)$|^(bake|blender|shoot|world-shoot|world-view|fly|game)[^/]*\.js$',f)])   # ?sky=live: the street, loaded only with the switch
__import__('shutil').copytree(_FD+'scan/data',os.path.join(os.path.dirname(os.path.abspath(OUT)),'scan'),dirs_exist_ok=True)   # the scanned people (film/scan)
if 'NR_OUT' not in os.environ:   # media/assets-index.json for the Lab ASSETS tab (labassets.js): the manifest plus every other media file, so the tab never goes stale
    import json
    _md=_ROOT+'games/mainhattan-nightrun/media/'
    _mf=json.load(open(_ROOT+'games-src/nightrun/assets-manifest.json',encoding='utf8'))
    _in={e['file'] for e in _mf}
    json.dump({'manifest':_mf,'extra':sorted(f for f in os.listdir(_md) if f.endswith('.webp') and f not in _in)},open(_md+'assets-index.json','w',encoding='utf8'),separators=(',',':'))
print(len(out))
import subprocess,hashlib
if 'NR_OUT' not in os.environ:   # B30: the service worker carries a hash of the page, so every deploy is a new worker and new cache names
    open(os.path.join(os.path.dirname(OUT),'sw.js'),'w',encoding='utf8').write(rd('sw.js').replace('__BUILD__',_h))
if 'NR_OUT' not in os.environ:subprocess.run(['python3',_ROOT+'games-src/scripts/stamp-copyright.py',OUT],check=True)
