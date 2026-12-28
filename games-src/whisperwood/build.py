# Builds whisperwood.html (one self-contained file), x.js (all scripts joined, for node --check) and the lazy 3D file games/whisperwood/models/wood3d.js.
# The board comes only from content/tiles.json. Shared parts are inlined from games-src/shell, never copied.
import base64, hashlib, json, os, re
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src')
rd = lambda p: open(p, encoding='utf-8').read()
SH = lambda f: os.path.join(SP, 'shell', f)
face = lambda fam, w, f: "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (fam, w, base64.b64encode(open(SH(os.path.join('fonts', f)), 'rb').read()).decode())
FONTS = face('Cinzel', 700, 'cinzel-700.woff2') + face('Alegreya Sans', 400, 'alegreya-sans-400.woff2') + face('Alegreya Sans', 700, 'alegreya-sans-700.woff2')
three = rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js'))
wood = '\n;\n'.join(['!' + three[three.index('),') + 2:], rd(os.path.join(S, 'wood3d.js'))]) + '\n'
M = os.path.join(SP, '..', 'games', 'whisperwood', 'models'); os.makedirs(M, exist_ok=True)
open(os.path.join(M, 'wood3d.js'), 'w', encoding='utf-8').write(wood)
menu = 'const GXM={' + re.search(r'^  menuList\(.*?return m\}(?=,$)', rd(SH('shell.js')), re.S | re.M).group(0) + '};'   # the shared short menu alone
JS = [rd(SH('gx-scenario.js')), rd(os.path.join(S, 'scn.js')), 'const WW_TILES = ' + json.dumps(json.loads(rd(os.path.join(D, 'content', 'tiles.json'))), separators=(',', ':')) + ';', menu]
JS += [rd(os.path.join(D, f)) for f in ('puzzle.js', 'engine.js', 'ai.js', 'guide.js')]
JS += [rd(os.path.join(S, f)) for f in ('signs.js', 'faces.js', 'flat.js', 'board.js', 'notes.js', 'sound.js', 'table.js')]
two = lambda f: json.dumps(json.loads(rd(os.path.join(D, f))), separators=(',', ':'), ensure_ascii=False)
JS += ['window.WW_STORY=' + two('journey-story.json') + ';window.WW_COVER=' + two('coverage.json') + ';', rd(SH('gx-boxes.js')), rd(SH('gx-story.js')), rd(SH('gx-journey.js'))] + [rd(os.path.join(S, f)) for f in ('stages.js', 'place.js', 'journeyui.js', 'boxpage.js')]
JS += [rd(SH('gx-rules.js')), rd(os.path.join(S, 'rules.js')), rd(SH('gx-look3d.js')), rd(os.path.join(S, 'title.js')), rd(os.path.join(S, 'look3d.js')).replace('@V@', hashlib.md5(wood.encode()).hexdigest()[:8])]
body = rd(os.path.join(S, 'body.html')); tag = '<script src="lib.js"></script>'; assert tag in body
out = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', FONTS + rd(os.path.join(S, 'style.css')) + '\n' + rd(SH('gx-rules.css')) + ''.join('\n' + rd(SH(f)) for f in ('gx-boxes.css', 'gx-journey.css', 'gx-story.css')) + '\n' + rd(os.path.join(S, 'lessons.css'))) + body.replace(tag, '\n'.join('<script>\n' + j.replace('</script', '<\\/script') + '\n</script>' for j in JS))
open(os.path.join(D, 'whisperwood.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('whisperwood.html', len(out.encode('utf-8')), 'bytes; wood3d.js', len(wood.encode('utf-8')), 'bytes')
