import subprocess,pathlib
p=pathlib.Path('games-src/scripts/make-test-pages.py').resolve();g={'__file__':str(p)}
exec(p.read_text().split("plain('overdrive-street'")[0],g)
S,T=g['S'],g['T'];N=S/'overdrive-film/next'
keep=[f.name for f in sorted(N.glob('*.js')) if f.name not in()]
subprocess.run(['python3',N/'build.py',*keep],check=True)
h=g['head']((S/'.staging/overdrive-next/index.html').read_text('utf8'));(T/'overdrive-new/index.html').write_text(h.replace(g['HEAD'],g['HEAD']+'<base href="../../mainhattan-overdrive/">',1),'utf8')
import subprocess as _s; _s.run(['python3','games-src/orch/pages/fresh.py','overdrive-new'],check=True)
