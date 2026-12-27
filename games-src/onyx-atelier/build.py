# Builds onyx-atelier.html (one self-contained file, fonts inlined) and x.js (all scripts joined, for node --check).
import os, re, base64, json, hashlib
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src')
def rd(p): return open(p, encoding='utf-8').read()
def face(fam, w, f): return "@font-face{font-family:'%s';font-weight:%s;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, base64.b64encode(open(os.path.join(D, 'fonts', f), 'rb').read()).decode())
SH = os.path.join('..', '..', 'shell', 'fonts')   # shared OFL fonts: games-src/shell/fonts/OFL-*.txt
fonts = '/* Cinzel and Alegreya Sans: SIL Open Font License 1.1 (shell/fonts/OFL-*.txt) */\n' + face('Cinzel', 700, os.path.join(SH, 'cinzel-700.woff2')) + face('Alegreya Sans', 400, os.path.join(SH, 'alegreya-sans-400.woff2')) + face('Alegreya Sans', 700, os.path.join(SH, 'alegreya-sans-700.woff2'))
SRC = {'gx-scenario.js': os.path.join(SP, 'shell', 'gx-scenario.js')}
for f in ('scn.js', 'data.js', 'glass.js', 'engine.js', 'ai.js', 'art.js', 'stages.js', 'ui.js', 'tutor.js', 'people.js', 'place.js', 'backdrops.js', 'story.js'): SRC[f] = os.path.join(S, f)
for f in ('gx-story.js', 'gx-journey.js', 'gx-campaign.js'): SRC[f] = os.path.join(SP, 'shell', f)   # the journey: shared kits, campaign.json (stops), journey-story.json (words)
SRC['gx-rules.js'] = os.path.join(SP, 'shell', 'gx-rules.js'); SRC['rules.js'] = os.path.join(S, 'rules.js')
SRC['gx-boxes.js'] = os.path.join(SP, 'shell', 'gx-boxes.js'); SRC['boxpage.js'] = os.path.join(S, 'boxpage.js')
SRC['gx-look3d.js'] = os.path.join(SP, 'shell', 'gx-look3d.js'); SRC['look3d.js'] = os.path.join(S, 'look3d.js'); SRC['campaign-data.js'] = None
h = rd(os.path.join(S, 'head.html')).replace('/*FONTS*/', fonts + '\n' + rd(os.path.join(SP, 'shell', 'gx-campaign.css')) + rd(os.path.join(SP, 'shell', 'gx-journey.css')) + rd(os.path.join(SP, 'shell', 'gx-story.css')) + rd(os.path.join(SP, 'shell', 'gx-rules.css')) + rd(os.path.join(SP, 'shell', 'gx-boxes.css')) + rd(os.path.join(S, 'boxpage.css')))
body = rd(os.path.join(S, 'body.html'))
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f
    assert tag in body, f
    src = ''.join('window.%s = %s;' % (k, json.dumps(json.load(open(os.path.join(D, j), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False)) for k, j in (('CAMPAIGN', 'campaign.json'), ('JSTORY', 'journey-story.json'))) if p is None else rd(p)
    body = body.replace(tag, '<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
# 3D look: three + the two 3D files go into games/onyx-atelier/models/look3d.js, fetched only on demand (src/look3d.js)
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + rd(os.path.join(S, 'tray3d.js')) + '\n;\n' + rd(os.path.join(S, 'case3d.js')) + '\n;\n' + rd(os.path.join(S, 'map3d.js'))
M = os.path.join(SP, '..', 'games', 'onyx-atelier', 'models'); os.makedirs(M, exist_ok=True); open(os.path.join(M, 'look3d.js'), 'w', encoding='utf-8').write(look)
body = body.replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8])
for _f in (os.path.join(S, 'dev.js'), os.path.join(os.path.join(SP, 'shell'), 'gx-devreport.js')):   # dev bug notes: inert unless ?dev=1
    body = body.replace('</body>', '<script>\n' + rd(_f).replace('</script', '<\\/script') + '\n</script>\n</body>', 1)
out = h + body
out = out.replace('<script>', '<script>\nconst GXM={' + re.search(r'^  menuList\(.*?return m\}(?=,$)', rd(os.path.join(SP, 'shell', 'shell.js')), re.S | re.M).group(0) + '};\n</script>\n<script>', 1)   # the shared short menu alone, without the rest of shell.js
open(os.path.join(D, 'onyx-atelier.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('onyx-atelier.html', len(out.encode('utf-8')), 'bytes')
