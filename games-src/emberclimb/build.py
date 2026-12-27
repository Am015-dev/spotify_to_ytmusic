# Builds emberclimb.html (one self-contained file) and x.js (our scripts joined, for node --check). Run from games-src/emberclimb/.
import os, json, re
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src')
rd = lambda p: open(p, encoding='utf-8').read()
core = 'var EC = (typeof EC !== "undefined") ? EC : {};\n' + '\n'.join(rd(os.path.join(S, f)) for f in ('cards.js', 'items.js', 'events.js', 'foes.js', 'data.js', 'extras.js', 'modes.js', 'engine.js', 'taste.js', 'ai.js'))
for _ in range(2): core = re.sub(r'(?m)^ */\*PART:(engine-[a-z]+\.js)\*/$', lambda m: rd(os.path.join(S, m[1])).rstrip('\n'), core)   # twice: engine-setup.js holds the mark of engine-modes.js
cj = os.path.join(D, 'core.js'); open(cj + '.%d' % os.getpid(), 'w', encoding='utf-8').write(core + '\nif (typeof module !== "undefined") module.exports = EC;\n'); os.replace(cj + '.%d' % os.getpid(), cj)   # in one step: tests load it while another test builds
assets = rd(os.path.join(D, 'assets.json')) if os.path.exists(os.path.join(D, 'assets.json')) else '{"items":[]}'
ui = rd(os.path.join(S, 'ui.js')).replace('/*PART:ui-screens.js*/', rd(os.path.join(S, 'ui-screens.js')) + '\n' + rd(os.path.join(S, 'ui-extras.js')) + '\n' + rd(os.path.join(S, 'tavern.js')) + '\n' + rd(os.path.join(S, 'boxpage.js')))
SP = os.path.abspath(os.path.join(D, '..'))
gxs = rd(os.path.join(SP, 'shell', 'gx-scenario.js'))
sh = lambda *p: rd(os.path.join(SP, *p))
# shared kits inlined (no local copies): viewport + tutor (+ their css), audio helper and music slots
gxs += '\n' + '\n'.join([sh('shell', 'shell.js'), sh('shell', 'gx-kit.js'), sh('shell', 'gx-viewport.js'), sh('shell', 'gx-help.js'), sh('shell', 'gx-boxes.js'), sh('shell', 'gx-tutor.js'), sh('shell', 'gx-scenario-tutor.js'), sh('shell', 'gx-campaign.js'), sh('audio', 'gameaudio.js'), sh('shell', 'gx-music.js')])
shellcss = sh('shell', 'shell.css') + '\n' + sh('shell', 'gx-kit.css') + '\n' + sh('shell', 'gx-help.css') + '\n' + sh('shell', 'gx-tutor.css') + '\n' + sh('shell', 'gx-scenario-tutor.css') + '\n' + sh('shell', 'gx-campaign.css') + '\n' + sh('shell', 'gx-rules.css') + '\n' + sh('shell', 'gx-boxes.css')
sound = rd(os.path.join(S, 'sound.js')); tutor = rd(os.path.join(S, 'tutor.js')) + '\n' + rd(os.path.join(S, 'lessons.js')) + '\n' + rd(os.path.join(S, 'stages.js')); camp = rd(os.path.join(S, 'camp.js'))
scn = rd(os.path.join(S, 'scn.js'))
# stems that have a picture file right now (games/emberclimb/media or a local media/ folder): the page only requests those, so a missing file never causes a 404
present = set()
for d in (os.path.join(D, 'media'), os.path.join(SP, '..', 'games', 'emberclimb', 'media')):
    if os.path.isdir(d): present |= {os.path.splitext(f)[0] for f in os.listdir(d) if f.endswith('.webp')}
# music files that exist (games/emberclimb/music/<slot>-<a|b>.mp3): only those are registered, so a missing file never causes a 404
mus = set()
for d in (os.path.join(D, 'music'), os.path.join(SP, '..', 'games', 'emberclimb', 'music')):
    if os.path.isdir(d): mus |= {os.path.splitext(f)[0] for f in os.listdir(d) if f.endswith('.mp3')}
out = rd(os.path.join(S, 'head.html')).replace('/*SHELLCSS*/', shellcss).replace('/*TAVERNCSS*/', rd(os.path.join(S, 'tavern.css')) + rd(os.path.join(S, 'extras.css')) + rd(os.path.join(S, 'boxpage.css')) + rd(os.path.join(S, 'stages.css'))) + rd(os.path.join(S, 'body.html'))
out = out.replace('/*DEV*/', rd(os.path.join(S, 'dev.js'))).replace('/*DEVREPORT*/', sh('shell', 'gx-devreport.js'))
out = out.replace('/*ASSETS*/', 'window.ASSETS=' + json.dumps({'items': [{k: x[k] for k in ('stem', 'kind', 'alpha') if k in x} for x in json.loads(assets)['items']]}, separators=(',', ':')) + ';window.MEDIA_PRESENT=' + json.dumps(sorted(present)) + ';').replace('/*CORE*/', core.replace('</script', '<\\/script')).replace('/*GXSCN*/', gxs.replace('</script', '<\\/script')).replace('/*SCN*/', scn.replace('</script', '<\\/script')).replace('/*UI*/', (rd(os.path.join(S, 'story.js')) + '\n' + ui).replace('</script', '<\\/script')).replace('/*SOUND*/', 'window.MUSIC_PRESENT=' + json.dumps(sorted(mus)) + ';' + sound).replace('/*HELP*/', rd(os.path.join(S, 'help.js'))).replace('/*TUTOR*/', tutor).replace('/*GXR*/', sh('shell', 'gx-rules.js')).replace('/*RULES*/', rd(os.path.join(S, 'rules.js'))).replace('/*CAMP*/', 'window.CAMPAIGN=' + json.dumps(json.load(open(os.path.join(D, 'campaign.json'))), separators=(',', ':')) + ';' + camp)
# ?look=3d: three + the 3D table go into games/emberclimb/models/table3d.js, fetched only on demand (src/look3d.js)
import hashlib
look = re.sub(r"^console\.warn\([^)]*\),", '!', sh('node_modules', 'three', 'build', 'three.min.js'), count=1).strip() + '\n;\n' + rd(os.path.join(S, 'relief3d.js')) + '\n;\n' + rd(os.path.join(S, 'table3d.js'))
M = os.path.join(SP, '..', 'games', 'emberclimb', 'models'); os.makedirs(M, exist_ok=True); open(os.path.join(M, 'table3d.js'), 'w', encoding='utf-8').write(look)
out = out.replace('/*LOOK3D*/', rd(os.path.join(S, 'look3d.js')).replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8]))
import base64   # shelf menu faces (same block build-all injects; id gx-menu keeps it idempotent)
face = lambda fam, w, f: "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, base64.b64encode(open(os.path.join(SP, 'shell', 'fonts', f), 'rb').read()).decode())
out = out.replace('</head>', '<style id="gx-menu">' + face('Cinzel', 700, 'cinzel-700.woff2') + face('Alegreya Sans', 400, 'alegreya-sans-400.woff2') + face('Alegreya Sans', 700, 'alegreya-sans-700.woff2') + sh('shell', 'gx-menu.css') + '</style>\n</head>', 1)
open(os.path.join(D, 'emberclimb.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('emberclimb.html', len(out.encode('utf-8')), 'bytes')
