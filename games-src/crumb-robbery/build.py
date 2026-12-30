# Builds the game as one page plus its pictures (film/play: the train, film/art/cards: the tickets). python3 build.py <folder>. Without a folder it stops: the site's own folder is the coordinator's.
import base64, json, os, re, shutil, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(D, '..', '..')); 
if len(sys.argv) < 2: sys.exit('build.py needs a folder, e.g. python3 build.py /tmp/crumb')
OUT = os.path.join(ROOT, sys.argv[1])
rd = lambda *p: open(os.path.join(D, *p), encoding='utf-8').read(); mini = lambda *p: json.dumps(json.loads(rd(*p)), separators=(',', ':'), ensure_ascii=False)
os.makedirs(os.path.join(OUT, 'media'), exist_ok=True)
shutil.rmtree(os.path.join(OUT, 'scene'), ignore_errors=True); shutil.copytree(os.path.join(D, 'film', 'play'), os.path.join(OUT, 'scene'))
shutil.copytree(os.path.join(D, 'real', 'pics'), os.path.join(OUT, 'scene', 'real'), ignore=shutil.ignore_patterns('*-off*') if 'pass' not in sys.argv else None)
for f in os.listdir(os.path.join(D, 'film', 'art', 'cards')): shutil.copyfile(os.path.join(D, 'film', 'art', 'cards', f), os.path.join(OUT, 'media', f))
font = "@font-face{font-family:Bree;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % base64.b64encode(open(os.path.join(D, 'look', 'bree-serif.woff2'), 'rb').read()).decode()
cover = json.loads(rd('coverage.json')); boxes = [b for b in cover['boxes'] if b.get('switch') != 'none']
has = lambda cars: all(os.path.exists(os.path.join(D, 'real', 'pics', *(['c%d' % cars] if cars != 4 else []), '%s-%s' % (d, f))) for d in ('phone', 'laptop') for f in ('set.webp', 'front.webp', 'lit.webp', 'part.webp', 'light.json', 'roll.webp'))
# three cars are the printed two-seat and three-seat train; without its pictures two seats ride the long train and three seats play two raccoons each
long = [n for n in (3, 4, 5, 6) if has(n)]; seats = [n for n in (2, 3, 4, 5, 6) if has(max(4, n))]; short = has(3)
shell = lambda f: open(os.path.join(ROOT, 'games-src', 'shell', f), encoding='utf-8').read()
for f in os.listdir(os.path.join(D, 'film', 'journey')): shutil.copyfile(os.path.join(D, 'film', 'journey', f), os.path.join(OUT, 'media', f))
journey = 'window.CAMPAIGN=%s;window.JSTORY=%s;const JPLACE=%s;' % (mini('campaign.json'), mini('journey-story.json'), mini('src', 'journey-place.json'))   # the journey: shell/CAMPAIGN.md 5 and 6
data = 'const CR_LONG=%s,CR_SHORT=%s,CR_SEATS=%s,CR_TRAIN=%s,CR_ROUNDS=%s,CR_COVER=%s;' % (long, int(short), seats, mini('content', 'train.json'), mini('content', 'rounds.json'), json.dumps([{'title': b.get('title') or b.get('name') or 'The base box', 'items': [{k: i[k] for k in ('what', 'published', 'ours') if k in i} for i in b['items']]} for b in boxes], ensure_ascii=False))
BOXES = sorted((f for f in os.listdir(os.path.join(D, 'boxes')) if f.endswith('.js') and not f.endswith('-test.js') and not f.startswith('lib')), key=lambda f: (f != 'npc.js', f))
JS = [data, journey, shell('gx-boxes.js'), rd('engine.js')] + [rd('boxes', f) for f in BOXES] + [rd('ai.js'), rd('src', 'journey-rules.js')] + [shell(f) for f in ('gx-story.js', 'gx-journey.js', 'gx-campaign.js')] + [rd('src', f + '.js') for f in ('loop', 'art', 'model', 'words', 'x2', 'packs', 'mishap', 'sound', 'live', 'gags', 'scene', 'game', 'first', 'windows', 'journey', 'journey-scn', 'boxpage')] + [rd('src', 'main.js')]
out = rd('src', 'head.html').replace('/*CSS*/', font + rd('src', 'style.css') + ''.join(shell(f) for f in ('gx-campaign.css', 'gx-journey.css', 'gx-story.css')) + rd('src', 'journey.css') + shell('gx-boxes.css') + '#gxBoxes{--bx-bg:#efdfb8;--bx-ink:#2a2030;--bx-sheet:#fff3d6;--bx-acc:#a8324a;--bx-accink:#fff3d6;--bx-head:#2a2030;--bx-headink:#fff3d6;--bx-line:#a87a14;--bx-font:Bree,Georgia,serif}') + rd('src', 'body.html').replace('<!--JS-->', '\n'.join('<script>\n' + j.replace('</script', '<\\/script') + '\n</script>' for j in JS))
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(out); print(OUT, len(out.encode()), 'bytes')
