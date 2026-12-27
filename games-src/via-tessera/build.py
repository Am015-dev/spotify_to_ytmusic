# Builds via-tessera.html (one self-contained file) and x.js (all scripts joined, for node --check).
# Shared part inlined from games-src/shell (never copied): gx-scenario.js (the ?scn= test states). Game sources live in src/;
# the numbered src/ui1..uiN.js parts are joined into ui.js (generated, git-ignored).
import hashlib, os, re
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src')
rd = lambda p: open(p, encoding='utf-8').read()
SH = lambda f: os.path.join(SP, 'shell', f)
parts = sorted((f for f in os.listdir(S) if re.match(r'ui\d+\.js$', f)), key=lambda f: int(re.findall(r'\d+', f)[0]))
open(os.path.join(D, 'ui.js'), 'w', encoding='utf-8').write(''.join(rd(os.path.join(S, f)) for f in parts))
SRC = {'gx-scenario.js': SH('gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'icons.js': os.path.join(S, 'icons.js'), 'data.js': os.path.join(S, 'data.js'), 'tiles.js': os.path.join(S, 'tiles.js'), 'maps-x.js': os.path.join(S, 'maps-x.js'), 'cards-x.js': os.path.join(S, 'cards-x.js'), 'lone.js': os.path.join(S, 'lone.js'), 'nemo.js': os.path.join(S, 'nemo.js'), 'seaway.js': os.path.join(S, 'seaway.js'), 'opensea.js': os.path.join(S, 'opensea.js'), 'fish.js': os.path.join(S, 'fish.js'), 'fishmarket.js': os.path.join(S, 'fishmarket.js'), 'gx-boxes.js': SH('gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js'), 'forum.js': os.path.join(S, 'forum.js'), 'partners.js': os.path.join(S, 'partners.js'),
       'engine.js': os.path.join(S, 'engine.js'), 'ai.js': os.path.join(S, 'ai.js'), 'art.js': os.path.join(S, 'art.js'), 'first.js': os.path.join(S, 'first.js'), 'stages.js': os.path.join(S, 'stages.js'), 'ui.js': os.path.join(D, 'ui.js'),
       'points.js': os.path.join(S, 'points.js'), 'boxes.js': os.path.join(S, 'boxes.js'), 'gx-scenario-tutor.js': SH('gx-scenario-tutor.js'), 'lessons.js': os.path.join(S, 'lessons.js'),
       'gx-rules.js': SH('gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js'), 'look3d.js': os.path.join(S, 'look3d.js'), 'dev.js': os.path.join(S, 'dev.js'), 'gx-devreport.js': SH('gx-devreport.js')}   # dev bug notes: inert unless ?dev=1
import base64
face = lambda fam, w, f: "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (fam, w, base64.b64encode(open(SH(os.path.join('fonts', f)), 'rb').read()).decode())
FONTS = face('Cinzel', 700, 'cinzel-700.woff2') + face('Alegreya Sans', 400, 'alegreya-sans-400.woff2') + face('Alegreya Sans', 700, 'alegreya-sans-700.woff2')   # shared shell faces, inlined so the page stays one file
h = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', FONTS + rd(os.path.join(S, 'style.css')) + '\n' + rd(SH('gx-scenario-tutor.css')) + '\n' + rd(SH('gx-rules.css')) + '\n' + rd(SH('gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css')) + '\n' + rd(os.path.join(S, 'stages.css')))
body = rd(os.path.join(S, 'body.html'))
# optional lesson sets (scenario lists on window.VTSCN): inlined when present, the script tag is dropped when missing
for f in ('lessons-a.js', 'lessons-b.js', 'lessons-c.js', 'lessons-d.js'):
    p = os.path.join(S, f)
    if os.path.exists(p): SRC[f] = p
    else: body = body.replace('<script src="%s"></script>' % f, '')
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    body = body.replace(tag, '<script>\n' + ((rd(SH('gx-look3d.js')) + '\n') if f == 'look3d.js' else '') + rd(p).replace('</script', '<\\/script') + '\n</script>')
# 3D is the normal look: three + the 3D map go into games/via-tessera/models/map3d.js, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js)
three = rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')); map3 = '\n;\n'.join(['!' + three[three.index('),') + 2:]] + [rd(os.path.join(S, f)) for f in ('relief3d.js', 'map3d.js')]) + '\n'
M3 = os.path.join(SP, '..', 'games', 'via-tessera', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'map3d.js'), 'w', encoding='utf-8').write(map3)
body = body.replace('@V@', hashlib.md5(map3.encode()).hexdigest()[:8])
out = h + body
out = out.replace('<script>', '<script>\nconst GXM={' + re.search(r'^  menuList\(.*?return m\}(?=,$)', rd(SH('shell.js')), re.S | re.M).group(0) + '};\n</script>\n<script>', 1)   # the shared short menu alone, without the rest of shell.js
open(os.path.join(D, 'via-tessera.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('via-tessera.html', len(out.encode('utf-8')), 'bytes')
