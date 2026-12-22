# Builds wildhaven.html (one self-contained file) and x.js (all scripts joined, for node --check).
# Shared shelf parts are inlined from ../shell/ and ../audio/ (read-only, never copied).
# A UI file in src/ that does not exist yet is skipped (the build works at every step); engine and shell files are required.
import os, re, json, glob
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src'); SH = os.path.join(SP, 'shell')
rd = lambda p: open(p, encoding='utf-8').read()

# assets.json = the picture slots; only media/<stem>.webp files that exist are listed, so the page never requests a missing file
man = json.load(open(os.path.join(D, 'assets.json'), encoding='utf-8'))
slots = json.load(open(os.path.join(D, 'asset-slots.json'), encoding='utf-8'))['slots']   # slots.py: every picture slot by file name
stems = {i['stem'] for i in man['items']} | {o['stem'] for o in slots}
media = os.path.join(REPO, 'games', 'wildhaven', 'media')
have = sorted(h for h in (os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(media, '*.webp'))) if h in stems)
campath = os.path.join(D, 'campaign.json')
camp_obj = json.load(open(campath, encoding='utf-8')) if os.path.exists(campath) else {}
# WH_SLOTS: file -> [fit, position, transparent]; loaded through new Image() with onerror fallback (art.js), so a missing file costs nothing
slotmap = {o['file']: [o['fit'], o['pos'], 1 if o['transparent'] else 0] for o in slots}
pre = ('window.WH_HAVE=' + json.dumps(have) + ';window.WH_MUSIC=[];\n' + 'window.WH_SLOTS=' + json.dumps(slotmap, separators=(',', ':')) + ';\n'
       + 'window.CAMPAIGN=' + json.dumps(camp_obj, separators=(',', ':'), ensure_ascii=False) + ';\n')

# (name, path, required). Order = load order. Engine files come before the UI files.
SHELL_JS = [('gx-scenario.js', os.path.join(SH, 'gx-scenario.js')), ('scn-table.js', os.path.join(S, 'scn-table.js')), ('scn-journey.js', os.path.join(S, 'scn-journey.js')), ('shell.js', os.path.join(SH, 'shell.js')),
            ('gx-kit.js', os.path.join(SH, 'gx-kit.js')), ('gx-viewport.js', os.path.join(SH, 'gx-viewport.js')), ('gx-help.js', os.path.join(SH, 'gx-help.js')),
            ('gx-tutor.js', os.path.join(SH, 'gx-tutor.js')), ('gx-journey.js', os.path.join(SH, 'gx-journey.js')), ('gx-campaign.js', os.path.join(SH, 'gx-campaign.js')), ('gx-stage-end.js', os.path.join(SH, 'gx-stage-end.js')),
            ('gameaudio.js', os.path.join(SP, 'audio', 'gameaudio.js')), ('gx-music.js', os.path.join(SH, 'gx-music.js')),
            ('gx-rules.js', os.path.join(SH, 'gx-rules.js'))]
ENGINE_JS = ['data.js', 'names.js', 'map.js', 'effects.js', 'engine.js', 'ai.js', 'scenarios.js']
UI_JS = ['art.js', 'sfx.js', 'render.js', 'design.js', 'play.js', 'windows.js', 'lessons.js', 'valley.js', 'journey.js', 'fx.js', 'zoo.js', 'middle.js', 'table.js', 'dev.js', 'rules.js']
OPTIONAL = {'scn-table.js', 'scn-journey.js'} | set(UI_JS)

SRC = [(n, p, n in OPTIONAL) for n, p in SHELL_JS] + [(f, os.path.join(S, f), False) for f in ENGINE_JS] + [(f, os.path.join(S, f), True) for f in UI_JS]
css = '\n'.join(rd(os.path.join(SH, f)) for f in ('shell.css', 'gx-kit.css', 'gx-help.css', 'gx-tutor.css', 'gx-campaign.css', 'gx-journey.css', 'gx-stage-end.css', 'gx-rules.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', css)
body = rd(os.path.join(S, 'body.html'))
if os.path.exists(os.path.join(S, 'table.css')): h = h.replace('</head>', '<style>\n' + rd(os.path.join(S, 'table.css')) + '\n' + rd(os.path.join(S, 'middle.css')) + '\n</style>\n</head>')

js, skipped = [], []
for f, p, optional in SRC:
    if not os.path.exists(p):
        if optional:
            skipped.append(f); continue
        raise SystemExit('build: required file missing: ' + p)
    src = rd(p)
    if f == 'data.js': src = pre + src
    js.append('<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
js.append('<script>\n' + rd(os.path.join(SH, 'gx-devreport.js')) + '\n</script>')   # dev bug notes: inert unless ?dev=1
body = body.replace('<!--SCRIPTS-->', '\n'.join(js))
out = h + body
out = out.replace('__GX_BUILD_MD5__', __import__('hashlib').md5(out.encode('utf-8')).hexdigest())   # md5 of the build (with the placeholder), shown in dev bug notes
open(os.path.join(D, 'wildhaven.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('wildhaven.html', len(out.encode('utf-8')), 'bytes;', len(have), 'pictures present;',
      'skipped (not written yet): ' + ', '.join(skipped) if skipped else 'no UI file skipped')
