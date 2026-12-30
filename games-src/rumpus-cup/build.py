# Builds rumpus-cup.html (one page), x.js (all scripts joined, for node --check), the lazy 3D file and the baked stills in games/rumpus-cup/. Shared parts are inlined from games-src/shell, never copied.
# The stills in media/ come from tools/bake.js: run it again after a change of look/fig-*.js, look/set.js or src/coaches.js.
import base64, glob, hashlib, json, os, re, shutil, sys
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src'); L = os.path.join(D, 'look'); OUT = os.environ.get('RC_OUT') or os.path.join(SP, '..', 'games', 'rumpus-cup')   # RC_OUT: a try-out that leaves the live page's files alone
rd = lambda p: open(p, encoding='utf-8').read(); SH = lambda f: os.path.join(SP, 'shell', f); mini = lambda f: json.dumps(json.loads(rd(os.path.join(D, f))), separators=(',', ':'), ensure_ascii=False)
# the lazy 3D file: three.js, clay, figures (order: src/figure-order.json, some files share parts), set, stage; only when the stage is there
figs = [f for f in ('fig-%s.js' % n for n in json.loads(rd(os.path.join(S, 'figure-order.json')))) if os.path.exists(os.path.join(L, f))]
bridge = os.path.join(S, 'stage3d.js'); has3d = os.path.exists(os.path.join(L, 'stage.js')) and os.path.exists(bridge); lazy = ''
for d in ('models', 'media'): os.makedirs(os.path.join(OUT, d), exist_ok=True)
if has3d:
    three = rd(os.path.join(L, 'vendor', 'three.min.js')); three = '!' + three[three.index('),') + 2:]
    film = rd(os.path.join(L, 'film.js'))   # the look page's own film; three seams for our page (see src/stage3d.js). A change there that moves a seam stops the build
    for a, b in (("$ = function (s) { return document.querySelector(s); }", "$ = RCV.el"), ("tall ? [16, 4, foot, 4] : [40, 30, foot, 30]", "RCV.pad(tall)"), ("stage(); plaque();", "stage();")):
        assert film.count(a) == 1, 'look/film.js changed, seam not found: ' + a
        film = film.replace(a, b)
    lazy = '\n;\n'.join([three] + [rd(os.path.join(L, f)) for f in ['clay.js', 'figures.js'] + figs + ['set.js', 'still.js', 'sound.js', 'knocks.js', 'stage.js', 'adapter.js']] + [rd(bridge), film]) + '\n'
    open(os.path.join(OUT, 'models', 'stage3d.js'), 'w', encoding='utf-8').write(lazy)
pics = sorted(glob.glob(os.path.join(D, 'media', '*.webp'))); mv = hashlib.md5(b''.join(open(p, 'rb').read() for p in pics)).hexdigest()[:8]
for p in pics: shutil.copyfile(p, os.path.join(OUT, 'media', os.path.basename(p)))
FONT = "@font-face{font-family:Grandstander;font-weight:700;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % base64.b64encode(open(os.path.join(L, 'grandstander-700.woff2'), 'rb').read()).decode()
css = FONT + '\n'.join(rd(SH(f)) for f in ('gx-rules.css', 'gx-boxes.css', 'gx-journey.css', 'gx-story.css')) + '\n' + rd(os.path.join(S, 'style.css'))
menu = 'const GXM={' + re.search(r'^  menuList\(.*?return m\}(?=,$)', rd(SH('shell.js')), re.S | re.M).group(0) + '};'   # the shared short menu alone
data = 'const RC_CARDS=%s,RC_TOUR=%s,RC_FIELD=%s;' % (mini('content/cards.json'), mini('content/tour.json'), mini('field.json'))
PURE = [data, rd(os.path.join(D, 'engine.js')), rd(os.path.join(D, 'ai.js')), rd(os.path.join(S, 'teams.js'))]   # these also run in the rivals' own thread (brain.js)
JS = [(0, rd(SH('gx-scenario.js'))), (0, rd(os.path.join(S, 'scn.js')))] + [(1, p) for p in PURE] + [(0, menu + '\nwindow.RC_COVER=%s;window.RC_PLACES=%s;window.RC_JOKES=%s;' % (mini('coverage.json'), mini('src/places.json'), mini('src/jokes.json')))]
JS += [(0, rd(os.path.join(S, f))) for f in ('tale.js', 'art.js', 'sound.js', 'deal.js', 'brain.js', 'flat.js', 'match.js', 'game.js', 'hint.js', 'why.js', 'aim.js', 'guide.js', 'first.js', 'practise.js')] + [(0, 'window.RC_JOURNEY=%s;window.RC_STORY=%s;' % (mini('content/journey.json'), mini('journey-story.json'))), (0, rd(SH('gx-story.js'))), (0, rd(SH('gx-journey.js')))] + [(0, rd(os.path.join(S, f))) for f in ('aims.js', 'place.js', 'journeyui.js')] + [(0, rd(SH('gx-rules.js'))), (0, rd(os.path.join(S, 'rules.js'))), (0, rd(SH('gx-boxes.js'))), (0, rd(os.path.join(S, 'boxpage.js'))), (0, rd(SH('gx-look3d.js'))), (0, rd(os.path.join(S, 'look3d.js'))), (0, rd(os.path.join(S, 'title.js')))]
tag = '<script src="lib.js"></script>'; body = rd(os.path.join(S, 'body.html')); assert tag in body
out = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', css) + body.replace(tag, '\n'.join('<script%s>\n' % (' data-pure' if p else '') + j.replace('</script', '<\\/script') + '\n</script>' for p, j in JS))
out = out.replace('@M@', mv).replace('@HAS3D@', 'true' if has3d else 'false').replace('@V@', hashlib.md5(lazy.encode()).hexdigest()[:8])
# the new look: the lamp-lit table (film/), the standard. Its pictures are made into the test page's folder (film/studio/studio.py the table and the figures, film/bake/title.py the title) and copied beside the live page
F = os.path.join(D, 'film'); T = os.path.join(SP, '..', 'games', 'test', 'rumpus-lamp'); AR = os.path.join(T, 'lamp'); os.makedirs(os.path.join(OUT, 'lamp'), exist_ok=True)
art = sorted(glob.glob(os.path.join(AR, '*.webp'))); d = json.load(open(os.path.join(AR, 'lamp.json'))); d['fx'] = json.load(open(os.path.join(AR, 'fx.json')))
for p in art: shutil.copyfile(p, os.path.join(OUT, 'lamp', os.path.basename(p)))
d['v'] = hashlib.md5(b''.join(open(p, 'rb').read() for p in art)).hexdigest()[:8]; same = dict(beginner='pig', regular='cod', lookout='crab', oven='toaster', cousin='auntie'); d['c'] = {i: same.get(i, i) for i in {c['id'].removesuffix('S') for c in json.loads(rd(os.path.join(D, 'content/cards.json')))['cards']} if same.get(i, i) in d['f']}
d['c'] = dict(sorted(d['c'].items()))   # the same page from the same sources
# which look: ?look= first, then Settings (old = Classic, flat = Drawn). A picture that does not come: Classic for this visit
pick = """<script>(function(){var q=/[?&]look=([^&#]*)/.exec(location.search),p={},s=0;try{p=JSON.parse(localStorage.getItem('rumpus-cup-prefs')||'{}')||{};s=sessionStorage.getItem('rc_classic')}catch(e){}window.RC_LAMP=(q?q[1]==='lamp':!p.old&&!p.flat&&!s)?%s:null;if(!window.RC_LAMP)return;document.documentElement.className='lamp';var i=new Image();i.onerror=function(){if(q)return;try{sessionStorage.setItem('rc_classic','1')}catch(e){return}location.reload()};i.src='lamp/'+(innerWidth/innerHeight<.95?'tall':'wide')+'.webp?v='+RC_LAMP.v})()</script>""" % json.dumps(d, separators=(',', ':'))
out = out.replace('</head>', '<style>' + rd(os.path.join(F, 'lamp.css')).replace('@L@', d['v']) + '</style>\n<style>' + rd(os.path.join(S, 'play.css')) + '</style>\n' + pick + '\n</head>', 1); k = out.index('// look3d.js:'); k = out.rindex('<script>', 0, k); out = out[:k] + '<script>if(window.RC_LAMP){\n' + rd(os.path.join(F, 'lamp.js')) + '\n}</script>\n' + out[k:]
open(os.path.join(D, 'rumpus-cup.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script[^>]*>(.*?)</script>', out, re.S)))
# the test page: the same page with saves of its own and the fault box. python3 build.py --lamp
if '--lamp' in sys.argv:
    q = out.replace('media/', '../../rumpus-cup/media/').replace("'models/", "'../../rumpus-cup/models/"); live = rd(os.path.join(SP, '..', 'games', 'rumpus-cup', 'index.html')); q = q.replace('</head>', '<style>' + ''.join(re.findall(r"@font-face\{font-family:'Alegreya Sans'[^}]*\}", live)) + '</style>\n</head>', 1)
    mk = rd(os.path.join(SP, 'scripts', 'make-test-pages.py')); own = re.search(r"^HEAD = '(.*)'$", mk, re.M).group(1) + '<script>' + rd(os.path.join(SP, 'scripts', 'test-report.js')) + '</script>'; q = q.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + own, 1); assert own in q
    open(os.path.join(T, 'index.html'), 'w', encoding='utf-8').write(q); print('rumpus-lamp', len(q.encode()), 'bytes,', len(d['f']), 'figures,', sum(os.path.getsize(p) for p in art) // 1024, 'KB pictures')
print('rumpus-cup.html', len(out.encode()), 'bytes; stage3d.js', len(lazy.encode()), 'bytes;', len(pics), 'stills')
