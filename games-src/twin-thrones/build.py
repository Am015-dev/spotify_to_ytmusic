# Builds twin-thrones.html (one self-contained file) and x.js (all scripts joined, for node --check). Repo-relative paths.
import os, re, json
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src')
def rd(p): return open(p, encoding='utf-8').read()
# art slots: assets.json is the manifest; files in games/twin-thrones/media/<stem>.(webp|png) that exist NOW fill their slot (no 404s for the rest)
man = json.load(open(os.path.join(D, 'assets.json'), encoding='utf-8'))
media = os.path.join(REPO, 'games', 'twin-thrones', 'media')
have = {}
for it in man['items']:
    for ext in ('webp', 'png'):
        if os.path.exists(os.path.join(media, it['stem'] + '.' + ext)): have[it['stem']] = 'media/%s.%s' % (it['stem'], ext); break
meta = {i['stem']: {'kind': i['kind'], 'w': i['w'], 'h': i['h']} for i in man['items']}
mus = {}
mdir = os.path.join(REPO, 'games', 'twin-thrones', 'music')
for sl in ('menu', 'age1', 'age2', 'age3', 'victory', 'defeat'):
    for v in 'ab':
        if os.path.exists(os.path.join(mdir, '%s-%s.mp3' % (sl, v))): mus['%s-%s' % (sl, v)] = 'url:music/%s-%s.mp3' % (sl, v)
ASSETS_JS = 'var TT_ASSETS = %s;\nvar TT_HAVE = %s;\nvar TT_MUSIC = %s;\n' % (json.dumps(meta, separators=(',', ':')), json.dumps(have, separators=(',', ':')), json.dumps(mus, separators=(',', ':')))
SH = lambda f: os.path.join(SP, 'shell', f)
SRC = {'shell.js': os.path.join(SP, 'shell', 'shell.js'), 'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js'), 'gx-viewport.js': SH('gx-viewport.js'), 'gx-help.js': SH('gx-help.js'), 'gx-tutor.js': SH('gx-tutor.js'), 'gx-scenario-tutor.js': SH('gx-scenario-tutor.js'), 'gx-music.js': SH('gx-music.js'), 'gx-scenario.js': os.path.join(SP, 'shell', 'gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'assets.js': None, 'boxes-art.js': os.path.join(S, 'boxes-art.js'), 'boxes-ui.js': os.path.join(S, 'boxes-ui.js'), 'art.js': os.path.join(S, 'art.js'), 'data.js': os.path.join(S, 'data.js'), 'boxes-data.js': os.path.join(S, 'boxes-data.js'), 'boxes.js': os.path.join(S, 'boxes.js'), 'engine.js': os.path.join(S, 'engine.js'), 'ai.js': os.path.join(S, 'ai.js'), 'first.js': os.path.join(S, 'first.js'), 'gx-story.js': SH('gx-story.js'), 'gx-journey.js': SH('gx-journey.js'), 'gx-campaign.js': SH('gx-campaign.js'), 'campaign-data.js': '', 'figures.js': os.path.join(S, 'figures.js'), 'place.js': os.path.join(S, 'place.js'), 'backdrops.js': os.path.join(S, 'backdrops.js'), 'journey.js': os.path.join(S, 'journey.js'), 'sound.js': os.path.join(S, 'sound.js'), 'ui.js': os.path.join(S, 'ui.js'), 'gx-boxes.js': SH('gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js'), 'stages.js': os.path.join(S, 'stages.js'), 'first-ui.js': os.path.join(S, 'first-ui.js'), 'lessons.js': os.path.join(S, 'lessons.js'), 'gx-rules.js': SH('gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js')}
h = rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', rd(os.path.join(SP, 'shell', 'shell.css')) + '\n' + rd(SH('gx-help.css')) + '\n' + rd(SH('gx-tutor.css')) + '\n' + rd(SH('gx-scenario-tutor.css')) + '\n' + rd(SH('gx-campaign.css')) + '\n' + rd(SH('gx-journey.css')) + '\n' + rd(SH('gx-story.css')) + '\n' + rd(os.path.join(S, 'journey.css')) + '\n' + rd(SH('gx-rules.css')) + '\n' + rd(SH('gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css')))
body = rd(os.path.join(S, 'body.html'))
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f
    assert tag in body, f
    src = (ASSETS_JS if p is None else ('window.CAMPAIGN = ' + json.dumps(json.load(open(os.path.join(D, 'campaign.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';\nwindow.JSTORY = ' + json.dumps(json.load(open(os.path.join(D, 'journey-story.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';') if f == 'campaign-data.js' else rd(p)).replace('</script', '<\\/script')
    body = body.replace(tag, '<script>\n' + src + '\n</script>')
for _f in (os.path.join(S, 'dev.js'), os.path.join(SP, 'shell', 'gx-devreport.js')):   # dev bug notes: inert unless ?dev=1
    body = body.replace('</body>', '<script>\n' + rd(_f).replace('</script', '<\\/script') + '\n</script>\n</body>', 1)
# 3D is the normal look on the laptop: one lazy file, three.js and the two cities, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js). It is written to games/twin-thrones/models/, which goes out with the page
three = rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')); three = '!' + three[three.index('),') + 2:]   # without its console note, as in the other games
look = '\n;\n'.join([three.strip()] + [rd(os.path.join(S, f)) for f in ('pieces3d.js', 'cities3d.js')])
M3 = os.path.join(REPO, 'games', 'twin-thrones', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'cities3d.js'), 'w', encoding='utf-8').write(look)
body = body.replace('</body>', '<script>\n' + rd(os.path.join(SP, 'shell', 'gx-look3d.js')) + '\n' + rd(os.path.join(S, 'look3d.js')).replace('@V@', __import__('hashlib').md5(look.encode('utf-8')).hexdigest()[:8]) + '\n</script>\n</body>', 1)
out = (h + body).replace('__GX_BUILD_MD5__', __import__('hashlib').md5((h + body).encode('utf-8')).hexdigest())
open(os.path.join(D, 'twin-thrones.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('twin-thrones.html', len(out.encode('utf-8')), 'bytes;', len(have), 'of', len(man['items']), 'art slots filled')
