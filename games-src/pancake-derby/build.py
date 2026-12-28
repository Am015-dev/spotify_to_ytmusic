# Builds Pancake Derby: pancake-derby.html (page) and models/table3d.js (three.js, the look, the table). python3 build.py [out folder]; default is the test page.
# Shared parts are inlined from games-src/shell. The faces in art/ come from tools/bake.js: run it again after a change of look/racers.js or the skins in src/words.js.
import base64, hashlib, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src'); L = os.path.join(D, 'look')
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(SP, '..', 'games', 'test', 'pancake-derby')
rd = lambda *p: open(os.path.join(*p), encoding='utf-8').read(); b64 = lambda *p: base64.b64encode(open(os.path.join(*p), 'rb').read()).decode(); SH = os.path.join(SP, 'shell')
mini = lambda f: json.dumps(json.loads(rd(D, f)), separators=(',', ':'), ensure_ascii=False)
face = lambda fam, w, p: "@font-face{font-family:'%s';font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (fam, w, p)
css = face('Lilita', '400 900', b64(D, 'art', 'lilita-one.woff2')) + face('Alegreya Sans', 400, b64(SH, 'fonts', 'alegreya-sans-400.woff2')) + face('Alegreya Sans', 700, b64(SH, 'fonts', 'alegreya-sans-700.woff2')) + rd(SH, 'gx-rules.css') + '\n' + rd(S, 'style.css')
# the look page's set with its own script taken out: butter, syrup and their flags were fixed there; in the game the napkins do that, and the finish cards lie where dish and spoon stood
set_ = rd(L, 'set.js')
for a, b in (("flag(sc, S.pos(10), '+1', '#2f7f3a', .2, 1.25, .42); flag(sc, S.pos(8), '\\u22121', '#c9341f', .05, 1.3, .42);", ''), ("butterdish(sc, X - .1, Z + .9, .62); spoon(sc, -X - .1, Z + .1, .5, .7);", '')):
    assert set_.count(a) == 1, 'look/set.js changed, seam not found: ' + a
    set_ = set_.replace(a, b)
three = rd(L, 'vendor', 'three.min.js'); three = '!' + three[three.index('),') + 2:]   # without its console note, as in the other games
lazy = '\n;\n'.join([three, rd(L, 'food.js'), rd(L, 'racers.js'), set_, rd(S, 'table3d.js')]) + '\n'; ver = hashlib.md5(lazy.encode()).hexdigest()[:8]
art = 'window.PD_ART=[%s];' % ','.join('"data:image/webp;base64,%s"' % b64(D, 'art', 'face-%d.webp' % i) if os.path.exists(os.path.join(D, 'art', 'face-%d.webp' % i)) else '""' for i in range(7))
PURE = ["var PD_GAME=%s;" % mini("content/game.json"), rd(D, "engine.js"), rd(D, "ai.js")]   # these also run in the rivals' own thread (brain.js)
JS = [(0, rd(SH, 'gx-scenario.js')), (0, rd(S, 'scn.js'))] + [(1, p) for p in PURE] + [(0, art)] + [(0, rd(S, f)) for f in ('words.js', 'sound.js', 'brain.js', 'dock.js', 'cards.js', 'play.js', 'first.js')] + [(0, rd(SH, 'gx-rules.js')), (0, rd(S, 'rules.js')), (0, rd(S, 'title.js').replace('@V@', ver))]
out = rd(S, 'head.html').replace('/*CSS*/', css) + rd(S, 'body.html') + '\n'.join('<script%s>\n' % (' data-pure' if p else '') + j.replace('</script', '<\\/script') + '\n</script>' for p, j in JS) + '\n</body></html>\n'
os.makedirs(os.path.join(OUT, 'models'), exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(out); open(os.path.join(OUT, 'models', 'table3d.js'), 'w', encoding='utf-8').write(lazy)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script[^>]*>(.*?)</script>', out, re.S)))
print(OUT, len(out.encode()), 'bytes; table3d.js', len(lazy.encode()), 'bytes', ver)
