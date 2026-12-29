import subprocess,pathlib,shutil
p=pathlib.Path('games-src/scripts/make-test-pages.py').resolve();s=p.read_text();g={'__file__':str(p)}
exec(s.split("plain('overdrive-street'")[0],g)
b=s[s.index("for g, n in (("):s.index("ITEMS = [")].replace("('hoardbreakers', 'hoardbreakers-new'), ","").replace("(('nebula-aces', 'nebula-new'))","(('nebula-aces', 'nebula-new'),)")
exec(b,g);T=g['T']
f=T/'nebula-new/index.html';t=f.read_text('utf8');f.write_text(t.replace(g['HEAD'],g['HEAD']+'<base href="../../nebula-aces/"><script>if(!localStorage.getItem("na_look"))localStorage.setItem("na_look","film")</script>',1),'utf8');assert '<base href="../../nebula-aces/">' in f.read_text('utf8')
subprocess.run(['git','clean','-fdq','--',str(T/'nebula-new')],check=True)
import subprocess as _s; _s.run(['python3','games-src/orch/pages/fresh.py','nebula-new'],check=True)
