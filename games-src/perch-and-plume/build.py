# Builds perch-and-plume.html (one self-contained file) and x.js (all scripts joined, for node --check).
# Shared shelf parts are inlined from ../shell/ (read-only, never copied): shell, gx-kit, gx-viewport, gx-help, gx-tutor, gx-campaign, gx-music, gx-scenario.
import os, re, sys, json, glob, base64, hashlib
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src'); SH = os.path.join(SP, 'shell')
rd = lambda p: open(p, encoding='utf-8').read()
# every picture is drawn by the page itself (toon.js, toonbirds.js, comic.js, scenery.js): no picture files
music = sorted(os.path.basename(f) for f in glob.glob(os.path.join(REPO, 'games', 'perch-and-plume', 'music', '*.mp3')))
pre = 'window.PP_MUSIC=' + json.dumps(music) + ';\n'
inl = lambda v, f: 'window.' + v + '=' + json.dumps(json.load(open(os.path.join(D, f), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';\n'
camp = inl('CAMPAIGN', 'campaign.json') + inl('JSTORY', 'journey-story.json')
UI = ['words.js', 'boxpage.js', 'table.js', 'map.js', 'garden.js', 'solocard.js', 'turn.js', 'story.js', 'flow.js', 'coach.js', 'screens.js', 'journey.js', 'shelfkit.js', 'stages.js']   # the game's own UI, in load order
SRC = [('gx-scenario.js', os.path.join(SH, 'gx-scenario.js')), ('scn.js', os.path.join(S, 'scn.js')), ('shell.js', os.path.join(SH, 'shell.js')), ('gx-kit.js', os.path.join(SH, 'gx-kit.js')),
       ('gx-viewport.js', os.path.join(SH, 'gx-viewport.js')), ('gx-help.js', os.path.join(SH, 'gx-help.js')), ('gx-tutor.js', os.path.join(SH, 'gx-tutor.js')), ('gx-story.js', os.path.join(SH, 'gx-story.js')), ('gx-journey.js', os.path.join(SH, 'gx-journey.js')), ('gx-campaign.js', os.path.join(SH, 'gx-campaign.js')),
       ('gameaudio.js', os.path.join(SP, 'audio', 'gameaudio.js')), ('gx-music.js', os.path.join(SH, 'gx-music.js')), ('gx-boxes.js', os.path.join(SH, 'gx-boxes.js')),
       ('data.js', os.path.join(S, 'data.js')), ('data-x.js', os.path.join(S, 'data-x.js')), ('engine-x.js', os.path.join(S, 'engine-x.js')), ('engine-regional.js', os.path.join(S, 'engine-regional.js')), ('engine-solo.js', os.path.join(S, 'engine-solo.js')), ('engine.js', os.path.join(S, 'engine.js')), ('ai.js', os.path.join(S, 'ai.js')), ('toon.js', os.path.join(S, 'toon.js')), ('toonbirds.js', os.path.join(S, 'toonbirds.js')), ('toonbirds-box.js', os.path.join(S, 'toonbirds-box.js')), ('comic.js', os.path.join(S, 'comic.js')), ('scenery.js', os.path.join(S, 'scenery.js')), ('place.js', os.path.join(S, 'place.js')), ('stagebirds.js', os.path.join(S, 'stagebirds.js')), ('journey-rules.js', os.path.join(S, 'journey-rules.js'))] + [(f, os.path.join(S, f)) for f in UI] + [('gx-rules.js', os.path.join(SH, 'gx-rules.js')), ('rules.js', os.path.join(S, 'rules.js'))]
css = '\n'.join(rd(os.path.join(SH, f)) for f in ('shell.css', 'gx-kit.css', 'gx-help.css', 'gx-tutor.css', 'gx-campaign.css', 'gx-journey.css', 'gx-story.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', css)
sys.path.insert(0, S); from layer import layered
def comic_css():   # the fonts lie in fonts/ (open licence, only the letters we use)
    return re.sub(r'@@([\w-]+)@@', lambda m: base64.b64encode(open(os.path.join(D, 'fonts', m.group(1) + '.woff2'), 'rb').read()).decode(), rd(os.path.join(S, 'comic.css')) + rd(os.path.join(S, 'table.css')) + rd(os.path.join(S, 'journey.css')) + rd(os.path.join(S, 'solocard.css')))   # table.css: the table itself, comic.css: colours, type, windows and all other screens
m = re.search(r'<style>(.*?)</style>', h, re.S)
h = h[:m.start()] + '<style>' + layered(m.group(1)) + comic_css() + rd(os.path.join(SH, 'gx-rules.css')) + rd(os.path.join(SH, 'gx-boxes.css')) + rd(os.path.join(S, 'boxpage.css')) + rd(os.path.join(S, 'stages.css')) + '</style>' + h[m.end():]
body = rd(os.path.join(S, 'body.html'))
js = []
for f, p in SRC:
    src = rd(p)
    if f == 'data.js': src = pre + camp + src
    js.append('<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
# 3D is the normal look on the laptop: three + the two 3D files go into games/perch-and-plume/models/look3d.js, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js)
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + rd(os.path.join(S, 'sprite3d.js')) + '\n;\n' + rd(os.path.join(S, 'reserve3d.js'))
M3 = os.path.join(REPO, 'games', 'perch-and-plume', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'look3d.js'), 'w', encoding='utf-8').write(look)
js.append('<script>\n' + rd(os.path.join(SH, 'gx-look3d.js')) + '\n' + rd(os.path.join(S, 'look3d.js')).replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8]) + '\n</script>')
js.append('<script>\n' + rd(os.path.join(S, 'dev.js')) + '\n</script>')
js.append('<script>\n' + rd(os.path.join(SH, 'gx-devreport.js')) + '\n</script>')   # dev bug notes: inert unless ?dev=1
body = body.replace('<!--SCRIPTS-->', '\n'.join(js))
out = h + body
open(os.path.join(D, 'perch-and-plume.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('perch-and-plume.html', len(out.encode('utf-8')), 'bytes;', len(music), 'music files')
