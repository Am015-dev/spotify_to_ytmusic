# Builds hoardbreakers.html (one self-contained file) and x.js (all scripts joined, for node --check).
import base64, hashlib, os, re, shutil
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src'); SH = os.path.join(D, '..', 'shell')
rd = lambda p: open(p, encoding='utf-8').read()
face = lambda w: "@font-face{font-family:'Alegreya Sans';font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (w, base64.b64encode(open(os.path.join(SH, 'fonts', 'alegreya-sans-%d.woff2' % w), 'rb').read()).decode())
h = rd(os.path.join(S, 'head.html')).replace('/*CSS*/', face(400) + face(700) + rd(os.path.join(S, 'table.css')) + rd(os.path.join(SH, 'gx-rules.css')) + rd(os.path.join(SH, 'gx-boxes.css')) + rd(os.path.join(S, 'boxpage.css')) + rd(os.path.join(S, 'worn.css')))
body = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + rd(os.path.join(SH if m[1].startswith('gx-') else S, m[1])).replace('</script', '<\\/script') + '\n</script>', rd(os.path.join(S, 'body.html')))
# ?look=3d: three + the two 3D files go into games/hoardbreakers/models/look3d.js, fetched only on demand (src/look3d.js)
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(D, '..', 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + rd(os.path.join(D, '..', '..', '.claude', 'skills', 'film-look', 'code', 'motion.js')) + '\n;\n' + '\n;\n'.join(rd(os.path.join(S, f)) for f in ('real3d.js', 'cave3d.js', 'dungeon3d.js', 'fold3d.js', 'scan3d.js', 'figures3d.js', 'act3d.js', 'moments3d.js') if os.path.exists(os.path.join(S, f)))
M = os.environ.get('HB_MODELS') or os.path.join(D, '..', '..', 'games', 'hoardbreakers', 'models');   # HB_MODELS: a trial build beside the live one
os.makedirs(M, exist_ok=True); open(os.path.join(M, 'look3d.js'), 'w', encoding='utf-8').write(look)
shutil.copytree(os.path.join(D, 'scan'), os.path.join(M, 'scan'), dirs_exist_ok=True)   # figures and rock of the 3D look, loaded by src/scan3d.js, scan2d.js, real3d.js
body = body.replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8])
out = h + body
open(os.path.join(D, 'hoardbreakers.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('hoardbreakers.html', len(out.encode('utf-8')), 'bytes')
