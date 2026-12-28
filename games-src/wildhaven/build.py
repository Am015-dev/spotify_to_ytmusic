# Builds wildhaven.html (one self-contained file) and x.js (all scripts joined, for node --check).
# Shared shelf parts are inlined from ../shell/ and ../audio/ (read-only, never copied).
# A UI file in src/ that does not exist yet is skipped (the build works at every step); engine and shell files are required.
import os, re, json, glob
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src'); SH = os.path.join(SP, 'shell')
rd = lambda p: open(p, encoding='utf-8').read()

campath = os.path.join(D, 'campaign.json')
story = json.load(open(os.path.join(D, 'journey-story.json'), encoding='utf-8'))
camp_obj = json.load(open(campath, encoding='utf-8')) if os.path.exists(campath) else {}
pre = 'window.WH_MUSIC=[];\nwindow.CAMPAIGN=' + json.dumps(camp_obj, separators=(',', ':'), ensure_ascii=False) + ';\nwindow.JSTORY=' + json.dumps(story, separators=(',', ':'), ensure_ascii=False) + ';\n'

# (name, path, required). Order = load order. Engine files come before the UI files.
SHELL_JS = [('gx-scenario.js', os.path.join(SH, 'gx-scenario.js')), ('scn-table.js', os.path.join(S, 'scn-table.js')), ('scn-journey.js', os.path.join(S, 'scn-journey.js')), ('shell.js', os.path.join(SH, 'shell.js')),
            ('gx-film.js', os.path.join(SH, 'gx-film.js')),
            ('gx-kit.js', os.path.join(SH, 'gx-kit.js')), ('gx-viewport.js', os.path.join(SH, 'gx-viewport.js')), ('gx-help.js', os.path.join(SH, 'gx-help.js')),
            ('gx-tutor.js', os.path.join(SH, 'gx-tutor.js')), ('gx-story.js', os.path.join(SH, 'gx-story.js')), ('gx-journey.js', os.path.join(SH, 'gx-journey.js')), ('gx-campaign.js', os.path.join(SH, 'gx-campaign.js')), ('gx-stage-end.js', os.path.join(SH, 'gx-stage-end.js')),
            ('gameaudio.js', os.path.join(SP, 'audio', 'gameaudio.js')), ('gx-music.js', os.path.join(SH, 'gx-music.js')),
            ('gx-rules.js', os.path.join(SH, 'gx-rules.js')), ('gx-boxes.js', os.path.join(SH, 'gx-boxes.js'))]
TOY_JS = ['toykit.js', 'toyzoo.js', 'toysea.js', 'toyshore.js', 'toybox.js', 'toyworld.js']   # the picture book: every picture of the game is drawn here
ENGINE_JS = ['data.js', 'sea.js', 'plots.js', 'printed.js', 'tide.js', 'wing.js', 'names.js', 'map.js', 'effects.js', 'engine.js', 'ai.js', 'scenarios.js']
UI_JS = ['art.js', 'sfx.js', 'render.js', 'plotsui.js', 'design.js', 'play.js', 'windows.js', 'lessons.js', 'valley.js', 'stagezoo.js', 'journey.js', 'fx.js', 'zoo.js', 'middle.js', 'first.js', 'film.js', 'table.js', 'dev.js', 'rules.js', 'boxpage.js', 'look3d.js']
OPTIONAL = {'scn-table.js', 'scn-journey.js'} | set(UI_JS)

SRC = [(n, p, n in OPTIONAL) for n, p in SHELL_JS] + [(f, os.path.join(S, f), False) for f in ENGINE_JS + TOY_JS] + [(f, os.path.join(S, f), True) for f in UI_JS]
css = '\n'.join(rd(os.path.join(SH, f)) for f in ('shell.css', 'gx-kit.css', 'gx-help.css', 'gx-tutor.css', 'gx-campaign.css', 'gx-journey.css', 'gx-story.css', 'gx-stage-end.css', 'gx-rules.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', css)
body = rd(os.path.join(S, 'body.html'))
if os.path.exists(os.path.join(S, 'table.css')): h = h.replace('</head>', '<style>\n' + rd(os.path.join(S, 'table.css')) + '\n' + rd(os.path.join(S, 'middle.css')) + '\n' + rd(os.path.join(S, 'journey.css')) + '\n' + rd(os.path.join(S, 'plots.css')) + '\n' + rd(os.path.join(S, 'first.css')) + '\n' + rd(os.path.join(SH, 'gx-film.css')) + '\n' + rd(os.path.join(S, 'film.css')) + '\n' + rd(os.path.join(S, 'order.css')) + '\n' + rd(os.path.join(SH, 'gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css')) + '\n</style>\n</head>')

h = re.sub(r'@@([\w-]+)@@', lambda m: __import__('base64').b64encode(open(os.path.join(D, 'fonts', m.group(1) + '.woff2'), 'rb').read()).decode(), h)   # Lilita One (heads) and Nunito (text), both OFL

# 3D is the normal look: three + the four 3D files go into games/wildhaven/models/zoo3d.js, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js)
zoo3 = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + '\n;\n'.join(rd(os.path.join(S, f)) for f in ('clay3d.js', 'zoo3d.js', 'place3d.js', 'valley3d.js'))
M3 = os.path.join(REPO, 'games', 'wildhaven', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'zoo3d.js'), 'w', encoding='utf-8').write(zoo3)
js, skipped = [], []
for f, p, optional in SRC:
    if not os.path.exists(p):
        if optional:
            skipped.append(f); continue
        raise SystemExit('build: required file missing: ' + p)
    src = rd(p)
    if f == 'data.js': src = pre + src
    if f == 'look3d.js': src = rd(os.path.join(SH, 'gx-look3d.js')) + '\n' + src.replace('@V@', __import__('hashlib').md5(zoo3.encode('utf-8')).hexdigest()[:8])
    if f == 'film.js': src = src.replace('@FV@', __import__('hashlib').md5(b''.join(open(q, 'rb').read() for q in sorted(glob.glob(os.path.join(REPO, 'games', 'wildhaven', 'media', 'film*'))))).hexdigest()[:8])   # new films get a new address
    js.append('<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
js.append('<script>\n' + rd(os.path.join(SH, 'gx-devreport.js')) + '\n</script>')   # dev bug notes: inert unless ?dev=1
body = body.replace('<!--SCRIPTS-->', '\n'.join(js))
out = h + body
out = out.replace('__GX_BUILD_MD5__', __import__('hashlib').md5(out.encode('utf-8')).hexdigest())   # md5 of the build (with the placeholder), shown in dev bug notes
open(os.path.join(D, 'wildhaven.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('wildhaven.html', len(out.encode('utf-8')), 'bytes;', 'no picture files;',
      'skipped (not written yet): ' + ', '.join(skipped) if skipped else 'no UI file skipped')
