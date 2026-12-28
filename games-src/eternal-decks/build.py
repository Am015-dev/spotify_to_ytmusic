# Builds eternal-decks.html (one self-contained page) and x.js (all scripts, for node --check). Shared kit files are inlined from ../shell.
import os, re, base64, hashlib
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src'); SH = os.path.join(D, '..', 'shell')
rd = lambda p: open(p, encoding='utf-8').read()
SRC = {'gx-scenario.js': os.path.join(SH, 'gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'gx-viewport.js': os.path.join(SH, 'gx-viewport.js'), 'engine.js': os.path.join(S, 'engine.js'), 'bot.js': os.path.join(S, 'bot.js'), 'first-deal.js': os.path.join(S, 'first-deal.js'), 'ui.js': os.path.join(S, 'ui.js'), 'info.js': os.path.join(S, 'info.js'), 'clear.js': os.path.join(S, 'clear.js'), 'advice.js': os.path.join(S, 'advice.js'), 'stages.js': os.path.join(S, 'stages.js'), 'titles.js': os.path.join(S, 'titles.js'),
       'gx-story.js': os.path.join(SH, 'gx-story.js'), 'gx-journey.js': os.path.join(SH, 'gx-journey.js'), 'gx-campaign.js': os.path.join(SH, 'gx-campaign.js'), 'journey-map.js': os.path.join(S, 'journey-map.js'), 'journey-levels.js': os.path.join(S, 'journey-levels.js'), 'first.js': os.path.join(S, 'first.js'), 'journey.js': os.path.join(S, 'journey.js'), 'gx-rules.js': os.path.join(SH, 'gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js'),
       'gx-boxes.js': os.path.join(SH, 'gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js'), 'look3d.js': os.path.join(S, 'look3d.js')}
face = lambda fam, w, f, d=os.path.join(SH, 'fonts'): "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, base64.b64encode(open(os.path.join(d, f), 'rb').read()).decode())
css = face('Grandstander', 700, 'grandstander-700.woff2', S) + face('Alegreya Sans', 400, 'alegreya-sans-400.woff2') + face('Alegreya Sans', 700, 'alegreya-sans-700.woff2') + '\n' + ''.join(rd(os.path.join(SH, f)) + '\n' for f in ('gx-campaign.css', 'gx-journey.css', 'gx-story.css')) + rd(os.path.join(S, 'style.css')) + '\n' + rd(os.path.join(SH, 'gx-rules.css')) + '\n' + rd(os.path.join(SH, 'gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', css)
body = rd(os.path.join(S, 'body.html'))
# ?look=3d: three + the two 3D files go into games/eternal-decks/models/look3d.js, fetched only on demand (src/look3d.js)
three = rd(os.path.join(D, '..', 'node_modules', 'three', 'build', 'three.min.js')); three = '!' + three[three.index('),') + 2:]   # without its console note, as in the other games
look = '\n;\n'.join([three] + [rd(os.path.join(S, f)) for f in ('pop3d.js', 'book3d.js')]) + '\n'
M3 = os.path.join(D, '..', '..', 'games', 'eternal-decks', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'look3d.js'), 'w', encoding='utf-8').write(look)
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    body = body.replace(tag, '<script>\n' + rd(p).replace('</script', '<\\/script') + '\n</script>')
body = body.replace('<script src="campaign.js"></script>', '<script>\nwindow.CAMPAIGN = ' + rd(os.path.join(D, 'campaign.json')).replace('</', '<\\/') + ';\nwindow.JSTORY = ' + rd(os.path.join(D, 'journey-story.json')).replace('</', '<\\/') + ';\n</script>')   # Journey data (shell/CAMPAIGN.md)
body = body.replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8])
for _f in (os.path.join(S, 'dev.js'), os.path.join(SH, 'gx-devreport.js')):   # dev bug notes: inert unless ?dev=1
    body = body.replace('</body>', '<script>\n' + rd(_f).replace('</script', '<\\/script') + '\n</script>\n</body>', 1)
out = h + body
out = out.replace('<script>', '<script>\nconst GXM={' + re.search(r'^  menuList\(.*?return m\}(?=,$)', rd(os.path.join(SH, 'shell.js')), re.S | re.M).group(0) + '};\n</script>\n<script>', 1)   # the shared short menu alone, without the rest of shell.js
open(os.path.join(D, 'eternal-decks.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('eternal-decks.html', len(out.encode('utf-8')), 'bytes')
