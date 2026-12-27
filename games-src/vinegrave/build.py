# Builds vinegrave.html (one self-contained file) and x.js (all scripts joined, for node --check). Shelf shell copied from cauldron-fair's build:
# shell.js + gx-kit + gx-viewport + gx-campaign (+ campaign.json) + gx-music + gameaudio, inlined from games-src/shell (never copied).
import os, re, json, glob
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src')
rd = lambda p: open(p, encoding='utf-8').read()
parts = sorted((f for f in os.listdir(S) if re.match(r'ui\d+\.js$', f)), key=lambda f: int(re.findall(r'\d+', f)[0]))
parts[-1:-1] = ['boxes-s5.js', 'boxes-duo.js', 'boxes-scholar.js', 'boxes-x7.js', 'boxes-x5.js', 'boxes-x8.js', 'boxes.js', 'boxpage.js', 'first.js', 'first-stages.js']   # the pieces of the added boxes; the last ui file starts the page, so it stays last
open(os.path.join(D, 'ui.js'), 'w', encoding='utf-8').write(''.join(rd(os.path.join(S, f)) for f in parts))
mus = sorted(os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(REPO, 'games', 'vinegrave', 'music', '*.mp3')))
pre = 'window.VG_MUSIC=' + json.dumps(mus) + ';\n'
SH = lambda f: os.path.join(SP, 'shell', f)
SRC = {'gx-scenario.js': SH('gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'shell.js': SH('shell.js'), 'gx-kit.js': SH('gx-kit.js'), 'gx-viewport.js': SH('gx-viewport.js'),
       'gx-scenario-tutor.js': SH('gx-scenario-tutor.js'), 'lessons.js': os.path.join(D, 'lessons.js'), 'gx-journey.js': SH('gx-journey.js'), 'gx-story.js': SH('gx-story.js'), 'gx-campaign.js': SH('gx-campaign.js'), 'campaign-data.js': None, 'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js'),
       'gx-music.js': SH('gx-music.js'), 'data.js': os.path.join(S, 'data.js'), 'data-x4.js': os.path.join(S, 'data-x4.js'), 'data-x5.js': os.path.join(S, 'data-x5.js'), 'data-x7.js': os.path.join(S, 'data-x7.js'), 'data-x8.js': os.path.join(S, 'data-x8.js'), 'tale.js': os.path.join(S, 'tale.js'), 'coop.js': os.path.join(S, 'coop.js'), 'scholar.js': os.path.join(S, 'scholar.js'), 'story-cards.js': os.path.join(S, 'story-cards.js'), 'cards-x8.js': os.path.join(S, 'cards-x8.js'), 'crew.js': os.path.join(S, 'crew.js'), 'engine.js': os.path.join(S, 'engine.js'), 'ai.js': os.path.join(S, 'ai.js'), 'pics.js': os.path.join(S, 'pics.js'), 'pics-x4.js': os.path.join(S, 'pics-x4.js'), 'pics-x5.js': os.path.join(S, 'pics-x5.js'), 'pics-x7.js': os.path.join(S, 'pics-x7.js'), 'pics-x8.js': os.path.join(S, 'pics-x8.js'), 'cast.js': os.path.join(S, 'cast.js'), 'place.js': os.path.join(S, 'place.js'), 'journey.js': os.path.join(S, 'journey.js'), 'ui.js': os.path.join(D, 'ui.js'), 'gx-boxes.js': SH('gx-boxes.js'), 'gx-rules.js': SH('gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js'), 'look3d.js': os.path.join(S, 'look3d.js')}
# 3D is the normal look on the laptop: three and the 3D island go into one lazy file, games/vinegrave/models/island3d.js, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js)
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + rd(os.path.join(S, 'places3d.js')) + '\n;\n' + rd(os.path.join(S, 'island3d.js'))
M3 = os.path.join(REPO, 'games', 'vinegrave', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'island3d.js'), 'w', encoding='utf-8').write(look)
css = '\n'.join(rd(SH(f)) for f in ('shell.css', 'gx-kit.css', 'gx-campaign.css', 'gx-journey.css', 'gx-story.css', 'gx-scenario-tutor.css')) + '\n' + rd(os.path.join(S, 'style.css')) + '\n' + rd(SH('gx-rules.css')) + '\n' + rd(SH('gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', css)
body = rd(os.path.join(S, 'body.html'))
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    if f == 'campaign-data.js': src = 'window.CAMPAIGN = ' + json.dumps(json.load(open(os.path.join(D, 'campaign.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';'\
        + '\nwindow.JSTORY = ' + json.dumps(json.load(open(os.path.join(D, 'journey-story.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';'
    else: src = rd(p)
    if f == 'data.js': src = pre + src
    if f == 'look3d.js': src = rd(SH('gx-look3d.js')) + '\n' + src.replace('@V@', __import__('hashlib').md5(look.encode()).hexdigest()[:8])
    body = body.replace(tag, '<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
for _f in (os.path.join(S, 'dev.js'), os.path.join(SP, 'shell', 'gx-devreport.js')):   # dev bug notes: inert unless ?dev=1
    body = body.replace('</body>', '<script>\n' + rd(_f).replace('</script', '<\\/script') + '\n</script>\n</body>', 1)
out = (h + body).replace('__GX_BUILD_MD5__', __import__('hashlib').md5((h + body).encode('utf-8')).hexdigest())
open(os.path.join(D, 'vinegrave.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('vinegrave.html', len(out.encode('utf-8')), 'bytes;', len(mus), 'music files')
