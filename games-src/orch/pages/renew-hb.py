# renew only games/test/hoardbreakers-new (the hoardbreakers part of scripts/make-test-pages.py); the live folder is put back
import pathlib, shutil, subprocess
R = pathlib.Path(__file__).resolve().parents[3]; S = R / 'games-src'; src = (S / 'scripts/make-test-pages.py').read_text()
g = {'__file__': str(S / 'scripts/make-test-pages.py')}; exec(src[:src.index('def plain(')], g)
live = R / 'games/hoardbreakers'; d = R / 'games/test/hoardbreakers-new'
subprocess.run(['python3', S / 'scripts/build-all.py', 'hoardbreakers', '--no-check'], check=True, stdout=subprocess.DEVNULL)
shutil.rmtree(d, ignore_errors=True); shutil.copytree(live, d); shutil.copy(S / '.staging/hoardbreakers/index.html', d); (d / 'index.html').write_text(g['head']((d / 'index.html').read_text('utf8')), 'utf8')
if g['LIC'].exists(): shutil.copy(g['LIC'], d / 'LICENSE-cab-9-chase.txt')
subprocess.run(['git', 'checkout', '-q', '--', str(live)], cwd=R, check=True); subprocess.run(['git', 'clean', '-fdq', '--', str(live)], cwd=R, check=True)
subprocess.run(['python3', S / 'orch/pages/fresh.py', 'hoardbreakers-new'], cwd=R, check=True); subprocess.run(['python3', S / 'scripts/stamp-copyright.py', d / 'index.html'], cwd=R, check=True)
