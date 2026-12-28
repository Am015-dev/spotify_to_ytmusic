# Builds the page into games/test/dome-sweet-dome/ (index.html, three.min.js, toys.webp) and x.js (all scripts joined, for node --check).
# python3 build.py [folder]. The pictures in media/ come from tools/bake.js: run it again after a change of src/toys45.js.
import base64, hashlib, json, os, re, shutil, sys
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src'); L = os.path.join(D, 'look'); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, '..', '..', 'games', 'test', 'dome-sweet-dome')
rd = lambda *p: open(os.path.join(*p), encoding='utf-8').read(); mini = lambda *p: json.dumps(json.loads(rd(*p)), separators=(',', ':'), ensure_ascii=False); os.makedirs(OUT, exist_ok=True)
font = lambda n, w, f: "@font-face{font-family:%s;font-weight:%d;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (n, w, base64.b64encode(open(os.path.join(L, f), 'rb').read()).decode())
toys = 'null'; ver = '0'; m = os.path.join(D, 'media', 'toys.webp')
if os.path.exists(m):
    t = json.loads(rd(D, 'media', 'toys.json')); t['_rows'] = max(v[1] for v in t.values()) + 1; toys = json.dumps(t, separators=(',', ':')); ver = hashlib.md5(open(m, 'rb').read()).hexdigest()[:8]; shutil.copyfile(m, os.path.join(OUT, 'toys.webp'))
shutil.copyfile(os.path.join(L, 'vendor', 'three.min.js'), os.path.join(OUT, 'three.min.js'))
css = font('litho', 900, 'litho-900.woff2') + font('tape', 700, 'tape-700.woff2') + rd(S, 'style.css').replace('toys.webp', 'toys.webp?v=' + ver)
three = '\n;\n'.join(rd(*p) for p in ((L, 'tin.js'), (L, 'toys.js'), (S, 'toys45.js'), (L, 'set.js'), (S, 'stage.js')) if os.path.exists(os.path.join(*p)))
JS = [('data-pure', 'const DSD_CARDS=%s;' % mini(D, 'content', 'cards.json')), ('data-pure', rd(D, 'engine.js')), ('data-pure', rd(D, 'ai.js')), ('', 'window.DSD_TOYS=%s;' % toys)] + [('', rd(S, f)) for f in ('layout.js', 'words.js', 'sound.js', 'brain.js', 'show.js', 'hand.js', 'game.js', 'title.js', 'guide.js') if os.path.exists(os.path.join(S, f))]
esc = lambda j: j.replace('</script', '<\\/script'); tags = ''.join('<script %s>\n%s\n</script>\n' % (a, esc(j)) for a, j in JS) + '<script type="text/plain" id="three-src">\n%s\n</script>\n<script>\n%s\n</script>' % (esc(three), esc(rd(S, 'main.js')))
body = rd(S, 'body.html'); tag = '<script src="lib.js"></script>'; assert tag in body
if all(os.path.exists(os.path.join(D, 'film', 'art', f)) for f in ('phone-set.webp', 'laptop-set.webp', 'glass.webp')): import film.hook as F; css, tags = F.dress(D, OUT, css, tags, JS, esc)   # the shelf at night: baked table instead of the 3D one (film/)
out = rd(S, 'head.html').replace('/*CSS*/', css) + body.replace(tag, tags)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(out); open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n;\n'.join(j for _, j in JS) + '\n;\n' + three + '\n;\n' + rd(S, 'main.js'))
print('index.html', len(out.encode()), 'bytes; pictures', toys != 'null', '; 3D', os.path.exists(os.path.join(S, 'stage.js')))
