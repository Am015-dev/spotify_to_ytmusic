# Builds the night look for a local try-out, never into games/: night/index.html + night/models/night3d.js (both git-ignored). Then: node tools/night-serve.js
import os, re, subprocess, sys
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = os.path.join(D, 'src'); O = os.path.join(D, 'night', 'models'); rd = lambda p: open(p, encoding='utf-8').read()
live = os.path.join(D, '..', '..', 'games', 'clockwork-cadets', 'models', 'yard3d.js'); keep = open(live, 'rb').read(); subprocess.check_call([sys.executable, os.path.join(D, 'build.py')]); open(live, 'wb').write(keep);   # build.py writes the live file: put it back
os.makedirs(O, exist_ok=True)
three = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(D, '..', 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip()
import base64, json
js = '\n;\n'.join([three] + [rd(os.path.join(S, f)) for f in ('night-glsl.js', 'night-set.js', 'night-cast.js', 'night-plates.js')] + ['CCN.css=%s;CCN.tin="data:image/webp;base64,%s";' % (json.dumps(rd(os.path.join(S, 'night.css'))), base64.b64encode(open(os.path.join(S, 'scan', 'tin.webp'), 'rb').read()).decode())] + [rd(os.path.join(S, 'night.js'))])
open(os.path.join(O, 'night3d.js'), 'w', encoding='utf-8').write(js); open(os.path.join(D, 'night', 'index.html'), 'w', encoding='utf-8').write(rd(os.path.join(D, 'clockwork-cadets.html')))
print('night/models/night3d.js', len(js.encode()), 'bytes,', len(js.encode()) - len(three.encode()), 'of them ours')
