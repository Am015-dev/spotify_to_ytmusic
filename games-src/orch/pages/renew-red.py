import subprocess,pathlib,shutil,re
p=pathlib.Path('games-src/scripts/make-test-pages.py').resolve();g={'__file__':str(p)};exec(p.read_text().split("plain('overdrive-street'")[0].split("d = T / 'nightrun-new'")[0],g)
R,S,T=g['R'],g['S'],g['T'];import os
d=T/'redline-near';(d/'models').mkdir(parents=True,exist_ok=True);subprocess.run(['python3',S/'redline-rally/build.py'],check=True,stdout=subprocess.DEVNULL,env={**os.environ,'RR_MODELS':str(d/'models')})   # the files of this page only, scans too; nothing is written beside the live game
h=(S/'redline-rally/redline-rally.html').read_text('utf8');h,n=re.subn(r"'models/(film3d|race3d|scan3d)\.js'",r"'../test/redline-near/models/\1.js'",h);assert n==4,n
h=g['head'](h);h=h.replace(g['HEAD'],g['HEAD']+'<base href="../../redline-rally/"><script>window.RR_POOLS=1;if(!/[?&]look=/.test(location.search))history.replaceState(null,"",location.pathname+location.search+(location.search?"&":"?")+"look=night"+location.hash)</script>',1);(d/'index.html').write_text(h,'utf8')
import subprocess as _s; _s.run(['python3','games-src/orch/pages/fresh.py','redline-near'],check=True)
