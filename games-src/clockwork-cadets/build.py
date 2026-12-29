# Builds clockwork-cadets.html (one self-contained file) and x.js (all scripts joined, for node --check). Shared parts come from ../shell/.
import base64, hashlib, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src'); SH = os.path.join(D, '..', 'shell')
sys.path.insert(0, os.path.join(D, 'tools')); from suits_pack import pack
rd = lambda p: open(p, encoding='utf-8').read()
face = lambda w: "@font-face{font-family:'Alegreya Sans';font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (w, base64.b64encode(open(os.path.join(SH, 'fonts', 'alegreya-sans-%d.woff2' % w), 'rb').read()).decode())
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(D, '..', 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + rd(os.path.join(S, 'yard3d.js'))   # the 3D look, fetched only on demand (src/look3d.js)
M = os.environ.get('CC_MODELS') or os.path.join(D, '..', '..', 'games', 'clockwork-cadets', 'models'); os.makedirs(M, exist_ok=True); open(os.path.join(M, 'yard3d.js'), 'w', encoding='utf-8').write(look)   # CC_MODELS: a try-out that leaves the live page's files alone
three = look[:look.index('\n;\n')]   # the new look (src/night*.js), the standard; also fetched only on demand
KIT = pack(os.path.join(S, 'suits'))
night = '\n;\n'.join([three] + [rd(os.path.join(S, f)) for f in ('night-glsl.js', 'night-set.js', 'night-cast.js', 'night-plates.js', 'night-suits.js')] + ['CCN.css=%s;CCN.tin="data:image/webp;base64,%s";' % (json.dumps(rd(os.path.join(S, 'night.css'))), base64.b64encode(open(os.path.join(S, 'scan', 'tin.webp'), 'rb').read()).decode()), 'CCN.kit=%s;CCN.kitB="%s";CCN.kitN=%d;' % (rd(os.path.join(S, 'suits', 'suits.json')), base64.b64encode(KIT[0]).decode(), KIT[1]), 'CCN.skins={%s};' % ','.join('%s:"data:image/webp;base64,%s"' % (k, base64.b64encode(open(os.path.join(S, 'suits', k + '.webp'), 'rb').read()).decode()) for k in ('okko', 'dorrit', 'fenja', 'wexley')), rd(os.path.join(S, 'night.js'))])
open(os.path.join(M, 'night3d.js'), 'w', encoding='utf-8').write(night)
bx = '#gxBoxes{--bx-font:"Alegreya Sans",sans-serif;--bx-bg:#f3e3bd;--bx-ink:#2e2018;--bx-soft:#5f4937;--bx-line:#6b430f;--bx-rule:#dcc39a;--bx-sheet:#fbf0d6;--bx-off:#e8d5ac;--bx-hover:#fdeec2;--bx-acc:#eec46e;--bx-accink:#2e2018;--bx-link:#97301f;--bx-head:#7a4228;--bx-headink:#fff3d2;--bx-pic:#b98230}#gxBoxes svg.pic,#gxBoxes svg{max-width:100%;max-height:100%}\n'
h = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', face(400) + face(700) + rd(os.path.join(S, 'style.css')) + rd(os.path.join(SH, 'gx-rules.css')) + rd(os.path.join(SH, 'gx-boxes.css')) + rd(os.path.join(SH, 'gx-journey.css')) + rd(os.path.join(SH, 'gx-story.css')) + bx)
data = 'window.CC_STORY=%s;window.CC_COVER=%s;' % tuple(json.dumps(json.loads(rd(os.path.join(D, f))), separators=(',', ':'), ensure_ascii=False) for f in ('journey-story.json', 'coverage.json'))
body = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + (data + '\n' if m[1] == 'stages.js' else '') + rd(os.path.join(SH if m[1].startswith('gx-') else S, m[1])).replace('</script', '<\\/script') + '\n</script>', rd(os.path.join(S, 'body.html'))).replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8]).replace('@N@', hashlib.md5(night.encode()).hexdigest()[:8])
out = h + body
open(os.path.join(D, 'clockwork-cadets.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('clockwork-cadets.html', len(out.encode('utf-8')), 'bytes')
