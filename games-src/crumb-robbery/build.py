# Builds the game as one page plus the 3D file (loaded only when needed) and the ticket photographs. python3 build.py [folder], default games/test/crumb-robbery. Shared parts come from games-src/shell, never copied.
# Look: kit.js and cast.js are the files of the look trial, unchanged; src/set3d.js and src/table3d.js grew out of its set.js and film.js.
import base64, hashlib, json, os, re, shutil, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(D, '..', '..')); OUT = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else 'games/test/crumb-robbery')
rd = lambda *p: open(os.path.join(D, *p), encoding='utf-8').read(); mini = lambda *p: json.dumps(json.loads(rd(*p)), separators=(',', ':'), ensure_ascii=False)
os.makedirs(os.path.join(OUT, 'media'), exist_ok=True)
three = rd('look', 'vendor', 'three.min.js'); three = '!' + three[three.index('),') + 2:]   # without its console note, as in the other games
lazy = '\n;\n'.join([three, rd('look', 'kit.js'), rd('look', 'cast.js'), rd('src', 'set3d.js'), rd('src', 'table3d.js')]); open(os.path.join(OUT, 'stage3d.js'), 'w', encoding='utf-8').write(lazy)
for f in os.listdir(os.path.join(D, 'film', 'art', 'cards')): shutil.copyfile(os.path.join(D, 'film', 'art', 'cards', f), os.path.join(OUT, 'media', f))
font = "@font-face{font-family:Bree;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % base64.b64encode(open(os.path.join(D, 'look', 'bree-serif.woff2'), 'rb').read()).decode()
cover = json.loads(rd('coverage.json')); boxes = [b for b in cover['boxes'] if b.get('switch') != 'none']
data = 'const CR_TRAIN=%s,CR_ROUNDS=%s,CR_COVER=%s;' % (mini('content', 'train.json'), mini('content', 'rounds.json'), json.dumps([{'title': b.get('title') or b.get('name') or 'The base box', 'items': [{k: i[k] for k in ('what', 'published', 'ours') if k in i} for i in b['items']]} for b in boxes], ensure_ascii=False))
JS = [data, rd('engine.js'), rd('ai.js')] + [rd('src', f + '.js') for f in ('loop', 'art', 'model', 'words', 'sound', 'flat', 'game', 'first', 'windows')] + [rd('..', 'shell', 'gx-look3d.js'), rd('src', 'main.js').replace('@V@', hashlib.md5(lazy.encode()).hexdigest()[:8])]
out = rd('src', 'head.html').replace('/*CSS*/', font + rd('src', 'style.css')) + rd('src', 'body.html').replace('<!--JS-->', '\n'.join('<script>\n' + j.replace('</script', '<\\/script') + '\n</script>' for j in JS))
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(out); print(OUT, len(out.encode()), 'bytes; stage3d.js', len(lazy.encode()), 'bytes')
