# Builds wildmark.html (one self-contained file) and x.js (all scripts joined, for node --check). Shared shell files are inlined read-only from games-src/shell/.
import os, re, json, glob
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src'); SH = os.path.join(SP, 'shell')
rd = lambda p: open(p, encoding='utf-8').read()
# assets.json = every picture slot; media/<stem>.webp files that exist are listed so the page never requests a missing file
man = json.load(open(os.path.join(D, 'assets.json'), encoding='utf-8'))
stems = {i['stem'] for i in man['items']}
media = os.path.join(REPO, 'games', 'wildmark', 'media')
have = sorted(h for h in (os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(media, '*.webp'))) if h in stems)
music = sorted(os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(REPO, 'games', 'wildmark', 'music', '*.mp3')))
pre = 'window.WM_ASSETS=' + json.dumps({'items': [{k: i[k] for k in ('stem', 'kind', 'w', 'h', 'ratio', 'alpha', 'wave')} for i in man['items']]}, separators=(',', ':')) + ';window.WM_HAVE=' + json.dumps(have) + ';window.WM_MUSIC=' + json.dumps(music) + ';\n'
SRC = {'gx-scenario.js': os.path.join(SH, 'gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'shell.js': os.path.join(SH, 'shell.js'), 'gx-kit.js': os.path.join(SH, 'gx-kit.js'),
       'gx-viewport.js': os.path.join(SH, 'gx-viewport.js'), 'gx-help.js': os.path.join(SH, 'gx-help.js'), 'gx-tutor.js': os.path.join(SH, 'gx-tutor.js'), 'gx-scenario-tutor.js': os.path.join(SH, 'gx-scenario-tutor.js'), 'lessons.js': os.path.join(S, 'lessons.js'), 'first.js': os.path.join(S, 'first.js'), 'gx-story.js': os.path.join(SH, 'gx-story.js'), 'gx-journey.js': os.path.join(SH, 'gx-journey.js'), 'gx-campaign.js': os.path.join(SH, 'gx-campaign.js'),
       'campaign-data.js': None, 'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js'), 'gx-music.js': os.path.join(SH, 'gx-music.js'),
       'data.js': os.path.join(S, 'data.js'), 'engine.js': os.path.join(S, 'engine.js'), 'cards.js': os.path.join(S, 'cards.js'), 'scenarios.js': os.path.join(S, 'scenarios.js'), 'waymarks.js': os.path.join(S, 'waymarks.js'), 'goals.js': os.path.join(S, 'goals.js'), 'ai.js': os.path.join(S, 'ai.js'), 'faces.js': os.path.join(S, 'faces.js'), 'art.js': os.path.join(S, 'art.js'), 'ui.js': os.path.join(S, 'ui.js'), 'score.js': os.path.join(S, 'score.js'), 'extras.js': os.path.join(S, 'extras.js'),
       'help.js': os.path.join(S, 'help.js'), 'tutor.js': os.path.join(S, 'tutor.js'), 'figures.js': os.path.join(S, 'figures.js'), 'place.js': os.path.join(S, 'place.js'), 'campaign.js': os.path.join(S, 'campaign.js'), 'gx-rules.js': os.path.join(SH, 'gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js'), 'gx-boxes.js': os.path.join(SH, 'gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js'), 'look3d.js': os.path.join(S, 'look3d.js')}
# 3D is the normal look: three + the two 3D files go into games/wildmark/models/valley3d.js, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js)
v3 = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + rd(os.path.join(S, 'country3d.js')) + '\n;\n' + rd(os.path.join(S, 'valley3d.js'))
M3 = os.path.join(REPO, 'games', 'wildmark', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'valley3d.js'), 'w', encoding='utf-8').write(v3)
css_shell = rd(os.path.join(SH, 'shell.css')) + '\n' + rd(os.path.join(SH, 'gx-kit.css'))
css_game = '\n'.join(rd(os.path.join(SH, f)) for f in ('gx-rules.css', 'gx-campaign.css', 'gx-journey.css', 'gx-story.css', 'gx-help.css', 'gx-tutor.css', 'gx-scenario-tutor.css')) + '\n' + rd(os.path.join(S, 'skin.css')) + '\n' + rd(os.path.join(S, 'journey.css')) + '\n' + rd(os.path.join(SH, 'gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', css_shell).replace('/*GAME_CSS*/', css_game)
body = rd(os.path.join(S, 'body.html'))
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    if f == 'campaign-data.js': src = 'window.CAMPAIGN = ' + json.dumps(json.load(open(os.path.join(D, 'campaign.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';window.JSTORY = ' + json.dumps(json.load(open(os.path.join(D, 'journey-story.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';'
    else: src = rd(p)
    if f == 'look3d.js': src = rd(os.path.join(SH, 'gx-look3d.js')) + '\n' + src.replace('@V@', __import__('hashlib').md5(v3.encode('utf-8')).hexdigest()[:8])
    if f == 'data.js': src = pre + src
    body = body.replace(tag, '<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
for _f in (os.path.join(S, 'dev.js'), os.path.join(SP, 'shell', 'gx-devreport.js')):   # dev bug notes: inert unless ?dev=1
    body = body.replace('</body>', '<script>\n' + rd(_f).replace('</script', '<\\/script') + '\n</script>\n</body>', 1)
out = (h + body).replace('__GX_BUILD_MD5__', __import__('hashlib').md5((h + body).encode('utf-8')).hexdigest())
open(os.path.join(D, 'wildmark.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('wildmark.html', len(out.encode('utf-8')), 'bytes;', len(have), 'pictures present;', len(music), 'music files')
