# Builds fireside-rings.html (one self-contained page), x.js (all scripts joined, for node --check) and the lazy 3D file, pictures and music in games/fireside-rings/.
import base64, hashlib, os, re, shutil
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src'); OUT = os.path.join(SP, '..', 'games', 'fireside-rings')
rd = lambda p: open(p, encoding='utf-8').read(); SH = lambda f: os.path.join(SP, 'shell', f); b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
face = lambda fam, w, f: "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (fam, w, b64(SH(os.path.join('fonts', f))))
FONTS = face('Cinzel', 700, 'cinzel-700.woff2') + face('Alegreya Sans', 400, 'alegreya-sans-400.woff2') + face('Alegreya Sans', 700, 'alegreya-sans-700.woff2')
css = FONTS + '\n'.join(rd(SH(f)) for f in ('shell.css', 'gx-kit.css', 'gx-rules.css', 'gx-boxes.css', 'gx-campaign.css', 'gx-journey.css', 'gx-story.css')) + '\n' + '\n'.join(rd(os.path.join(S, f)) for f in ('style.css', 'first.css', 'journey.css', 'boxpage.css'))
SHARED = {'gx-boxes.js': SH('gx-boxes.js'), 'gx-campaign.js': SH('gx-campaign.js'), 'gx-journey.js': SH('gx-journey.js'), 'gx-story.js': SH('gx-story.js'), 'gx-scenario.js': SH('gx-scenario.js'), 'shell.js': SH('shell.js'), 'gx-kit.js': SH('gx-kit.js'), 'gx-viewport.js': SH('gx-viewport.js'), 'gx-rules.js': SH('gx-rules.js'), 'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js')}
PURE = {'engine.js': 'FireEngine', 'input.js': 'FireInput', 'ai.js': 'FireAI'}   # the files of step 1, unchanged: each in its own room, so that no name of theirs meets a name of the page
three = rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')); three = '!' + three[three.index('),') + 2:]   # without its console note, as in the other games
lazy = '\n;\n'.join([three] + [rd(os.path.join(S, f)) for f in ('folk3d.js', 'room3d.js', 'table3d.js')]) + '\n'
for d in ('models', 'media', 'music'): os.makedirs(os.path.join(OUT, d), exist_ok=True)
open(os.path.join(OUT, 'models', 'table3d.js'), 'w', encoding='utf-8').write(lazy)
for f in sorted(os.listdir(os.path.join(D, 'art'))):
    if f.endswith('.webp'): shutil.copyfile(os.path.join(D, 'art', f), os.path.join(OUT, 'media', f))
shutil.copyfile(os.path.join(D, 'art', 'inn.mp3'), os.path.join(OUT, 'music', 'main-a.mp3'))
body = rd(os.path.join(S, 'body.html'))
DATA = {'data.js': 'window.CAMPAIGN=%s;\nwindow.JSTORY=%s;\nwindow.FR_COVER=%s;' % tuple(rd(os.path.join(D, f)) for f in ('campaign.json', 'journey-story.json', 'coverage.json'))}   # the journey and the list of the box
def script(m):
    f = m.group(1)
    if f in DATA: return '<script>\n' + DATA[f] + '\n</script>'
    s = rd(SHARED.get(f) or os.path.join(D if f in PURE else S, f))
    if f in PURE: s = 'const %s = (() => {\n%s\nreturn %s; })();' % (PURE[f], s, PURE[f])
    if f == 'sound.js': s = 'window.FR_FIRE="%s";\n' % b64(os.path.join(D, 'art', 'fire.mp3')) + s
    if f == 'look3d.js': s = rd(SH('gx-look3d.js')) + '\n' + s.replace('@V@', hashlib.md5(lazy.encode()).hexdigest()[:8])
    return '<script>\n' + s.replace('</script', '<\\/script') + '\n</script>'
out = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', css) + re.sub(r'<script src="([^"]+)"></script>', script, body)
open(os.path.join(D, 'fireside-rings.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('fireside-rings.html', len(out.encode()), 'bytes; table3d.js', len(lazy.encode()))
