# Builds Pancake Derby: pancake-derby.html (page) and models/table3d.js (the table), art/ (its pictures). python3 build.py [out folder]; default is the test page.
# Shared parts are inlined from games-src/shell. The faces in art/ are cut from the racers' pictures by film/bake/pack.py.
import base64, glob, hashlib, json, os, re, shutil, sys
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src'); L = os.path.join(D, 'look')
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(SP, '..', 'games', 'test', 'pancake-derby')
rd = lambda *p: open(os.path.join(*p), encoding='utf-8').read(); b64 = lambda *p: base64.b64encode(open(os.path.join(*p), 'rb').read()).decode(); SH = os.path.join(SP, 'shell')
mini = lambda f: json.dumps(json.loads(rd(D, f)), separators=(',', ':'), ensure_ascii=False)
face = lambda fam, w, p: "@font-face{font-family:'%s';font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (fam, w, p)
css = face('Lilita', '400 900', b64(D, 'art', 'lilita-one.woff2')) + face('Alegreya Sans', 400, b64(SH, 'fonts', 'alegreya-sans-400.woff2')) + face('Alegreya Sans', 700, b64(SH, 'fonts', 'alegreya-sans-700.woff2')) + rd(SH, 'gx-rules.css') + '\n' + rd(SH, 'gx-boxes.css') + '\n' + rd(S, 'style.css')
# real/: the look made by code only (bake.cpp), shown with ?look=real; real/live.js + runners.bin (mesh.cpp): the runners live on that table, ?look=live. PD_LOOK=live python3 build.py makes a look the one without a question mark
# the table: film/table.js draws the path traced pictures of film/art (made by film/bake); look/ and src/table3d.js are the older live 3D table, no longer built in
lazy = 'window.PD_FILM=' + rd(D, 'film', 'art', 'film.json') + ';\nwindow.PD_REAL=' + (rd(D, 'real', 'art', 'film.json') if os.path.exists(os.path.join(D, 'real', 'art', 'film.json')) else 'null') + ';\nif(PD_REAL)PD_REAL.passes=' + (rd(D, 'real', 'art', 'passes.json') if os.path.exists(os.path.join(D, 'real', 'art', 'passes.json')) else '{}') + ';\nwindow.PD_LOOK=' + json.dumps(os.environ.get('PD_LOOK', '')) + ';window.PD_RUN=' + rd(D, 'real', 'art', 'runners.json').strip() + ';window.PD_RUN_V="' + hashlib.md5(b''.join(open(p, 'rb').read() for p in [os.path.join(D, 'real', 'art', n) for n in ['runners.bin', 'cakes.webp'] + ['face-%d.webp' % i for i in range(7)]])).hexdigest()[:8] + '";\n' + rd(D, 'real', 'live.js') + rd(D, 'film', 'table.js'); ver = hashlib.md5(lazy.encode()).hexdigest()[:8]
exp = 'window.PD_EXP={%s};' % ','.join('"%s":"data:image/webp;base64,%s"' % (os.path.basename(p)[7:-5], b64(p)) for p in sorted(glob.glob(os.path.join(D, 'media', 'exp-x1-*.webp'))))
art = exp + 'window.PD_ART=[%s];' % ','.join('"data:image/webp;base64,%s"' % b64(D, 'art', 'face-%d.webp' % i) if os.path.exists(os.path.join(D, 'art', 'face-%d.webp' % i)) else '""' for i in range(7))
PURE = ["var PD_GAME=%s;" % mini("content/game.json"), rd(D, "engine.js"), rd(D, "ai.js")]   # these also run in the rivals' own thread (brain.js)
JS = [(0, rd(SH, 'gx-scenario.js')), (0, rd(S, 'scn.js'))] + [(1, p) for p in PURE] + [(0, art)] + [(0, rd(S, f)) for f in ('words.js', 'boxes.js', 'sound.js', 'brain.js', 'dock.js', 'cards.js', 'play.js', 'first.js')] + [(0, rd(SH, 'gx-rules.js')), (0, rd(SH, 'gx-boxes.js')), (0, rd(S, 'rules.js')), (0, rd(S, 'title.js').replace('@V@', ver))]
out = rd(S, 'head.html').replace('/*CSS*/', css) + rd(S, 'body.html') + '\n'.join('<script%s>\n' % (' data-pure' if p else '') + j.replace('</script', '<\\/script') + '\n</script>' for p, j in JS) + '\n</body></html>\n'
os.makedirs(os.path.join(OUT, 'models'), exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(out); open(os.path.join(OUT, 'models', 'table3d.js'), 'w', encoding='utf-8').write(lazy)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script[^>]*>(.*?)</script>', out, re.S)))
os.makedirs(os.path.join(OUT, 'art'), exist_ok=True); [shutil.copy(p, os.path.join(OUT, 'art')) for p in glob.glob(os.path.join(D, 'film', 'art', '*.webp'))]
os.makedirs(os.path.join(OUT, 'art', 'real'), exist_ok=True); [shutil.copy(p, os.path.join(OUT, 'art', 'real')) for p in glob.glob(os.path.join(D, 'real', 'art', '*.webp')) + glob.glob(os.path.join(D, 'real', 'art', '*.bin'))]
print(OUT, len(out.encode()), 'bytes; table3d.js', len(lazy.encode()), 'bytes', ver)
