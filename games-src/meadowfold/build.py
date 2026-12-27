# Builds meadowfold.html (one self-contained file) and x.js (all scripts joined, for node --check). Shared shell files are inlined read-only from games-src/shell/.
import hashlib, json, os, re
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..'))
S = os.path.join(D, 'src'); SH = os.path.join(SP, 'shell')
rd = lambda p: open(p, encoding='utf-8').read()
SRC = {'gx-scenario.js': os.path.join(SH, 'gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'shell.js': os.path.join(SH, 'shell.js'), 'gx-kit.js': os.path.join(SH, 'gx-kit.js'),
'gx-viewport.js': os.path.join(SH, 'gx-viewport.js'), 'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js'),
        'icons.js': os.path.join(S, 'icons.js'), 'icons-boxes.js': os.path.join(S, 'icons-boxes.js'), 'data.js': os.path.join(S, 'data.js'), 'boxes.js': os.path.join(S, 'boxes.js'), 'engine.js': os.path.join(S, 'engine.js'), 'ai.js': os.path.join(S, 'ai.js'),
        'journey-data.js': os.path.join(S, 'journey-data.js'), 'gx-story.js': os.path.join(SH, 'gx-story.js'), 'journey-art.js': os.path.join(S, 'journey-art.js'), 'journey.js': os.path.join(S, 'journey.js'), 'art.js': os.path.join(S, 'art.js'), 'ui.js': os.path.join(S, 'ui.js'), 'first.js': os.path.join(S, 'first.js'), 'gx-boxes.js': os.path.join(SH, 'gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js'),
        'gx-scenario-tutor.js': os.path.join(SH, 'gx-scenario-tutor.js'), 'lessons.js': os.path.join(S, 'lessons.js'),
        'dev.js': os.path.join(S, 'dev.js'), 'gx-devreport.js': os.path.join(SH, 'gx-devreport.js'),
        'gx-rules.js': os.path.join(SH, 'gx-rules.js'), 'boxes-rules.js': os.path.join(S, 'boxes-rules.js'), 'rules.js': os.path.join(S, 'rules.js'), 'look3d.js': os.path.join(S, 'look3d.js')}   # dev bug notes: inert unless ?dev=1
css_shell = rd(os.path.join(SH, 'shell.css')) + '\n' + rd(os.path.join(SH, 'gx-kit.css')) + '\n' + rd(os.path.join(SH, 'gx-scenario-tutor.css')) + '\n' + rd(os.path.join(SH, 'gx-rules.css')) + '\n' + rd(os.path.join(SH, 'gx-story.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', css_shell).replace('/*GAME_CSS*/', rd(os.path.join(S, 'skin.css')) + '\n' + rd(os.path.join(S, 'journey.css')) + '\n' + rd(os.path.join(SH, 'gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css')))
body = rd(os.path.join(S, 'body.html'))
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    body = body.replace(tag, '<script>\n' + ((rd(os.path.join(SH, 'gx-look3d.js')) + '\n' if f == 'look3d.js' else '') + rd(p)).replace('</script', '<\\/script') + '\n</script>')
body = body.replace('/*JSTORY*/', 'window.JSTORY=' + json.dumps(json.load(open(os.path.join(D, 'journey-story.json'), encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';')
# 3D is the normal look: three + land3d.js go into games/meadowfold/models/look3d.js, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js)
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + rd(os.path.join(S, 'land3d.js'))
M = os.path.join(SP, '..', 'games', 'meadowfold', 'models'); os.makedirs(M, exist_ok=True); open(os.path.join(M, 'look3d.js'), 'w', encoding='utf-8').write(look)
body = body.replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8])
out = h + body
open(os.path.join(D, 'meadowfold.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('meadowfold.html', len(out.encode('utf-8')), 'bytes')
