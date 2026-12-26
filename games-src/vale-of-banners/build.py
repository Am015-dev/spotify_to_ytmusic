# Builds vale-of-banners.html (one self-contained file) and x.js (our scripts joined, for node --check). Run from anywhere.
import os, re, json, glob
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src'); rd = lambda p: open(p, encoding='utf-8').read()
SLUG = 'vale-of-banners'
# assets.json = every picture slot; only media/<stem>.webp files that exist are listed, so the page never requests a missing file
man = json.load(open(os.path.join(D, 'assets.json'), encoding='utf-8'))
stems = {i['stem'] for i in man['items']}
have = set()
for d in (os.path.join(REPO, 'games', SLUG, 'media'), os.path.join(D, 'media')):
    have |= {os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(d, '*.webp'))}
have = sorted(h for h in have if h in stems)
music = sorted(os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(REPO, 'games', SLUG, 'music', '*.mp3')))
pre = 'window.VB_ASSETS=' + json.dumps({'items': [{k: i.get(k) for k in ('stem', 'kind', 'w', 'h', 'ratio', 'alpha', 'wave')} for i in man['items']]}, separators=(',', ':')) + ';window.VB_HAVE=' + json.dumps(have) + ';window.VB_MUSIC=' + json.dumps(music) + ';\n'
SH = lambda f: os.path.join(SP, 'shell', f)
SRC = {'gx-scenario.js': SH('gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'shell.js': SH('shell.js'), 'gx-kit.js': SH('gx-kit.js'), 'gx-help.js': SH('gx-help.js'),
       'gx-tutor.js': SH('gx-tutor.js'), 'gx-story.js': SH('gx-story.js'), 'gx-journey.js': SH('gx-journey.js'), 'gx-campaign.js': SH('gx-campaign.js'), 'place.js': os.path.join(S, 'place.js'), 'journey.js': os.path.join(S, 'journey.js'), 'campaign-data.js': None, 'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js'),
       'gx-music.js': SH('gx-music.js'), 'data.js': os.path.join(S, 'data.js'), 'boxes.js': os.path.join(S, 'boxes.js'), 'engine.js': os.path.join(S, 'engine.js'), 'steward.js': os.path.join(S, 'steward.js'), 'ai.js': os.path.join(S, 'ai.js'), 'plan.js': os.path.join(S, 'plan.js'),
       'art.js': os.path.join(S, 'art.js'), 'story.js': os.path.join(S, 'story.js'), 'feel.js': os.path.join(S, 'feel.js'), 'first.js': os.path.join(S, 'first.js'), 'box-ui.js': os.path.join(S, 'box-ui.js'), 'figures.js': os.path.join(S, 'figures.js'), 'ui.js': os.path.join(S, 'ui.js'),
       'gx-scenario-tutor.js': SH('gx-scenario-tutor.js'), 'lessons.js': os.path.join(S, 'lessons.js'),
       'gx-rules.js': SH('gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js'),
       'gx-boxes.js': SH('gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js')}
css = rd(SH('shell.css')) + '\n' + rd(SH('gx-kit.css')) + '\n' + rd(SH('gx-campaign.css')) + '\n' + rd(SH('gx-journey.css')) + '\n' + rd(SH('gx-story.css')) + '\n' + rd(os.path.join(S, 'journey.css')) + '\n' + rd(SH('gx-help.css')) + '\n' + rd(SH('gx-tutor.css')) + '\n' + rd(SH('gx-scenario-tutor.css')) + '\n' + rd(SH('gx-rules.css')) + '\n' + rd(SH('gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', css).replace('/*TABLE_CSS*/', rd(os.path.join(S, 'table.css')))
body = rd(os.path.join(S, 'body.html')); js = lambda p: json.dumps(json.load(open(p, encoding='utf-8')), separators=(',', ':'), ensure_ascii=False)
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    src = ('window.CAMPAIGN = ' + js(os.path.join(D, 'campaign.json')) + ';\nwindow.JSTORY = ' + js(os.path.join(D, 'journey-story.json')) + ';') if p is None else rd(p)
    if f == 'place.js': src += '\nVB_PLACE.pieces = ' + js(os.path.join(S, 'place-pieces.json')) + ';'
    if f == 'data.js': src = pre + src
    body = body.replace(tag, '<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
for _f in (os.path.join(S, 'dev.js'), os.path.join(SP, 'shell', 'gx-devreport.js')):   # dev bug notes: inert unless ?dev=1
    body = body.replace('</body>', '<script>\n' + rd(_f).replace('</script', '<\\/script') + '\n</script>\n</body>', 1)
out = (h + body).replace('__GX_BUILD_MD5__', __import__('hashlib').md5((h + body).encode('utf-8')).hexdigest())
open(os.path.join(D, SLUG + '.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print(SLUG + '.html', len(out.encode('utf-8')), 'bytes;', len(have), 'pictures,', len(music), 'songs present')
