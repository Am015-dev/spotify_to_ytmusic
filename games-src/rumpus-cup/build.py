# Builds rumpus-cup.html (one page), x.js (all scripts joined, for node --check), the lazy 3D file and the baked stills in games/rumpus-cup/. Shared parts are inlined from games-src/shell, never copied.
# The stills in media/ come from tools/bake.js: run it again after a change of look/fig-*.js, look/set.js or src/coaches.js.
import base64, glob, hashlib, json, os, re, shutil
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src'); L = os.path.join(D, 'look'); OUT = os.path.join(SP, '..', 'games', 'rumpus-cup')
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
JS += [(0, rd(os.path.join(S, f))) for f in ('tale.js', 'art.js', 'sound.js', 'brain.js', 'flat.js', 'match.js', 'game.js', 'hint.js', 'guide.js', 'first.js', 'practise.js')] + [(0, 'window.RC_JOURNEY=%s;window.RC_STORY=%s;' % (mini('content/journey.json'), mini('journey-story.json'))), (0, rd(SH('gx-story.js'))), (0, rd(SH('gx-journey.js')))] + [(0, rd(os.path.join(S, f))) for f in ('aims.js', 'place.js', 'journeyui.js')] + [(0, rd(SH('gx-rules.js'))), (0, rd(os.path.join(S, 'rules.js'))), (0, rd(SH('gx-boxes.js'))), (0, rd(os.path.join(S, 'boxpage.js'))), (0, rd(SH('gx-look3d.js'))), (0, rd(os.path.join(S, 'look3d.js'))), (0, rd(os.path.join(S, 'title.js')))]
tag = '<script src="lib.js"></script>'; body = rd(os.path.join(S, 'body.html')); assert tag in body
out = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', css) + body.replace(tag, '\n'.join('<script%s>\n' % (' data-pure' if p else '') + j.replace('</script', '<\\/script') + '\n</script>' for p, j in JS))
out = out.replace('@M@', mv).replace('@HAS3D@', 'true' if has3d else 'false').replace('@V@', hashlib.md5(lazy.encode()).hexdigest()[:8])
open(os.path.join(D, 'rumpus-cup.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script[^>]*>(.*?)</script>', out, re.S)))
print('rumpus-cup.html', len(out.encode()), 'bytes; stage3d.js', len(lazy.encode()), 'bytes;', len(pics), 'stills')
