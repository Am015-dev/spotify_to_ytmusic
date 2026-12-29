# python3 tools/live-page.py: builds the night look and puts it into games/test/clockwork-night/ (nothing else in games/), switched on also for the short link; then the build time and the notice
import hashlib, os, re, shutil, subprocess, sys
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = os.path.join(D, '..', '..'); T = os.path.join(R, 'games', 'test', 'clockwork-night'); run = lambda *a: subprocess.check_call([sys.executable, *a])
run(os.path.join(D, 'tools', 'night-build.py')); js = open(os.path.join(D, 'night', 'models', 'night3d.js'), 'rb').read(); h = open(os.path.join(D, 'night', 'index.html'), encoding='utf-8').read()
h, n = re.subn(r'models/night3d\.js\?v=\w+', 'models/night3d.js?v=' + hashlib.md5(js).hexdigest()[:8], h); assert n == 1   # a browser keeps the old file for as long as this name stays
h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8"><script id="nightlook">{const U=new URL(location.href);if(!U.searchParams.has("look")){U.searchParams.set("look","night");history.replaceState(null,"",U)}}</script>', 1); assert 'id="nightlook"' in h
open(os.path.join(T, 'index.html'), 'w', encoding='utf-8').write(h); shutil.copy(os.path.join(D, 'night', 'models', 'night3d.js'), os.path.join(T, 'models'))
run(os.path.join(R, 'games-src', 'orch', 'pages', 'fresh.py'), 'clockwork-night'); run(os.path.join(R, 'games-src', 'scripts', 'stamp-copyright.py'), os.path.join(T, 'index.html'))
