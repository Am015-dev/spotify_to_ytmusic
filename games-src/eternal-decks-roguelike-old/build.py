# Builds eternal-decks.html (one self-contained page; art and music load from games/eternal-decks/media|music) and x.js (all scripts, for node --check).
# Shared kit files are inlined from ../shell (gx-scenario, gx-campaign, menu fonts); no local copies.
import os, re, json, base64
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); S = os.path.join(D, 'src'); SH = os.path.join(SP, 'shell')
rd = lambda p: open(p, encoding='utf-8').read()
SRC = {'gx-scenario.js': os.path.join(SH, 'gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'gx-campaign.js': os.path.join(SH, 'gx-campaign.js'), 'gx-stage-end.js': os.path.join(SH, 'gx-stage-end.js'), 'campaign-data.js': None,
       'data.js': os.path.join(S, 'data.js'), 'engine.js': os.path.join(S, 'engine.js'), 'bot.js': os.path.join(S, 'bot.js'), 'ui.js': os.path.join(S, 'ui.js')}
face = lambda fam, w, f: "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, base64.b64encode(open(os.path.join(SH, 'fonts', f), 'rb').read()).decode())
css = face('Cinzel', 700, 'cinzel-700.woff2') + face('Alegreya Sans', 400, 'alegreya-sans-400.woff2') + face('Alegreya Sans', 700, 'alegreya-sans-700.woff2') + '\n' + rd(os.path.join(SH, 'gx-campaign.css')) + '\n' + rd(os.path.join(SH, 'gx-stage-end.css')) + '\n' + rd(os.path.join(S, 'style.css'))
h = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', css)
body = rd(os.path.join(S, 'body.html'))
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    js = ('window.CAMPAIGN=' + json.dumps(json.load(open(os.path.join(D, 'campaign.json'), encoding='utf-8')), separators=(',', ':')) + ';') if p is None else rd(p)
    body = body.replace(tag, '<script>\n' + js.replace('</script', '<\\/script') + '\n</script>')
out = h + body
open(os.path.join(D, 'eternal-decks.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('eternal-decks.html', len(out.encode('utf-8')), 'bytes')
