# Builds redline-rally.html (one self-contained file) and x.js (all scripts joined, for node --check).
import os, re, json, glob
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src')
rd = lambda p: open(p, encoding='utf-8').read()
# assets.json = the manifest of every picture slot; media/<stem>.webp files that exist are listed so the page never requests a missing file
man = json.load(open(os.path.join(D, 'assets.json'), encoding='utf-8'))
media = os.path.join(REPO, 'games', 'redline-rally', 'media')
have = sorted(os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(media, '*.webp')))
have = [h for h in have if h in {i['stem'] for i in man['items']}]
mus = os.path.join(REPO, 'games', 'redline-rally', 'music')
have_mus = sorted(os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(mus, '*.mp3')))   # only files that exist are registered, so a missing track never logs a 404
pre = 'window.RR_MUSIC=' + json.dumps(have_mus) + ';window.RR_ASSETS=' + json.dumps({'items': [{k: i[k] for k in ('stem', 'kind', 'w', 'h', 'ratio', 'alpha', 'wave')} for i in man['items']]}, separators=(',', ':')) + ';window.RR_HAVE=' + json.dumps(have) + ';\n'
SRC = {'gx-scenario.js': os.path.join(SP, 'shell', 'gx-scenario.js'), 'gx-viewport.js': os.path.join(SP, 'shell', 'gx-viewport.js'), 'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js'), 'gx-music.js': os.path.join(SP, 'shell', 'gx-music.js'), 'sound.js': os.path.join(S, 'sound.js'), 'camp.js': os.path.join(S, 'camp.js'), 'gx-journey.js': os.path.join(SP, 'shell', 'gx-journey.js'), 'gx-campaign.js': os.path.join(SP, 'shell', 'gx-campaign.js'), 'gx-story.js': os.path.join(SP, 'shell', 'gx-story.js'), 'story-data.js': '', 'cast.js': os.path.join(S, 'cast.js'), 'place.js': os.path.join(S, 'place.js'), 'shop.js': os.path.join(S, 'shop.js'), 'shell.js': os.path.join(SP, 'shell', 'shell.js'), 'campaign-data.js': '', 'scn.js': os.path.join(S, 'scn.js'), 'data.js': os.path.join(S, 'data.js'), 'exp-data.js': os.path.join(S, 'exp-data.js'), 'track.js': os.path.join(S, 'track.js'), 'engine.js': os.path.join(S, 'engine.js'), 'ai.js': os.path.join(S, 'ai.js'), 'world.js': os.path.join(S, 'world.js'), 'art.js': os.path.join(S, 'art.js'), 'live.js': os.path.join(S, 'live.js'), 'table.js': os.path.join(S, 'table.js'), 'calm.js': os.path.join(S, 'calm.js'), 'play.js': os.path.join(S, 'play.js'), 'first.js': os.path.join(S, 'first.js'), 'full.js': os.path.join(S, 'full.js'), 'title.js': os.path.join(S, 'title.js'), 'gx-scenario-tutor.js': os.path.join(SP, 'shell', 'gx-scenario-tutor.js'), 'lessons.js': os.path.join(D, 'lessons.js'), 'gx-rules.js': os.path.join(SP, 'shell', 'gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js'), 'gx-boxes.js': os.path.join(SP, 'shell', 'gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js')}
h = rd(os.path.join(S, 'head.html')); body = rd(os.path.join(S, 'body.html'))
h = h.replace('</style>', rd(os.path.join(SP, 'shell', 'shell.css')) + '\n' + rd(os.path.join(SP, 'shell', 'gx-campaign.css')) + '\n' + rd(os.path.join(SP, 'shell', 'gx-journey.css')) + '\n' + rd(os.path.join(SP, 'shell', 'gx-story.css')) + '\n' + rd(os.path.join(S, 'journey.css')) + '\n' + rd(os.path.join(SP, 'shell', 'gx-scenario-tutor.css')) + '\n' + rd(os.path.join(SP, 'shell', 'gx-rules.css')) + '\n' + rd(os.path.join(SP, 'shell', 'gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css')) + '\n</style>', 1)
h = h.replace('</head>', '<style>\n' + rd(os.path.join(S, 'calm.css')) + '</style>\n</head>', 1)   # last, so that it wins over head.html
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    src = (rd(p) if p else '').replace('</script', '<\\/script')
    if f == 'data.js': src = pre + src
    if f == 'campaign-data.js': src = 'window.CAMPAIGN = ' + json.dumps(json.load(open(os.path.join(D, 'campaign.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';'
    if f == 'story-data.js': src = 'window.JSTORY = ' + json.dumps(json.load(open(os.path.join(D, 'journey-story.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';'
    body = body.replace(tag, '<script>\n' + src + '\n</script>')
import base64 as _b
for k, f in (('/*ENG_LOW*/', 'engine-low.wav'), ('/*ENG_HIGH*/', 'engine-high.wav')): assert k in body, k; body = body.replace(k, _b.b64encode(open(os.path.join(D, 'audio', f), 'rb').read()[44:]).decode())   # recorded engine, audio/SOURCES.md
body = body.replace('</body>', '<script>\n' + rd(os.path.join(S, 'dev.js')) + '\n</script>\n<script>\n' + rd(os.path.join(SP, 'shell', 'gx-devreport.js')) + '\n</script>\n</body>', 1)   # dev bug notes: inert unless ?dev=1
out = h + body
import base64   # shelf menu faces (same block build-all injects; id gx-menu keeps it idempotent)
face = lambda fam, w, f: "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, base64.b64encode(open(os.path.join(SP, 'shell', 'fonts', f), 'rb').read()).decode())
poster = open(os.path.join(D, 'fonts', 'limelight-400.woff2'), 'rb').read()
out = out.replace('</head>', '<style>@font-face{font-family:Limelight;font-display:swap;src:url(data:font/woff2;base64,' + base64.b64encode(poster).decode() + ') format("woff2")}</style>\n<style id="gx-menu">' + face('Cinzel', 700, 'cinzel-700.woff2') + face('Alegreya Sans', 400, 'alegreya-sans-400.woff2') + face('Alegreya Sans', 700, 'alegreya-sans-700.woff2') + rd(os.path.join(SP, 'shell', 'gx-menu.css')) + '</style>\n</head>', 1)
open(os.path.join(D, 'redline-rally.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
# the 3D race: one lazy file with three.js; the page asks for it after the title stands (never with ?look=flat). It is written to games/redline-rally/models/, which goes out with the page
M3 = os.environ.get('RR_MODELS') or os.path.join(D, '..', '..', 'games', 'redline-rally', 'models')   # RR_MODELS: try the 3D race without touching the live page's files
os.makedirs(M3, exist_ok=True); three = rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')); three = '!' + three[three.index('),') + 2:]   # without its console note, as in the other games
open(os.path.join(M3, 'race3d.js'), 'w', encoding='utf-8').write('\n;\n'.join([three] + [rd(os.path.join(S, f)) for f in ('scenery3d.js', 'places3d.js', 'marks3d.js', 'road3d.js')]) + '\n')
open(os.path.join(M3, 'film3d.js'), 'w', encoding='utf-8').write(rd(os.path.join(S, 'pools3d.js')) + '\n;\n' + rd(os.path.join(S, 'scans3d.js')) + '\n;\n' + rd(os.path.join(S, 'driver3d.js')) + '\n;\n' + rd(os.path.join(S, 'cars3d.js')) + '\n;\n' + rd(os.path.join(S, 'side3d.js')) + '\n;\n' + rd(os.path.join(S, 'film3d.js')))   # the new look, asked for unless Settings > Look says Classic
sc = os.path.join(D, 'scan', 'data')   # scanned people, plants, grounds, sky (scan/SOURCES.md), asked for only with the new look
open(os.path.join(M3, 'scan3d.js'), 'w', encoding='utf-8').write('window.SCAN3DATA=' + json.dumps({f[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(sc, f), 'rb').read()).decode() for f in sorted(os.listdir(sc)) if f.endswith('.webp')}) + ';\n')
import shutil; shutil.copyfile(os.path.join(D, 'scan', 'LICENSE-people-library.txt'), os.path.join(M3, 'LICENSE-people-library.txt'))   # MIT: its notice goes out with the people
print('redline-rally.html', len(out.encode('utf-8')), 'bytes;', len(have), 'pictures present')
