# Builds the page for a local try-out, never into games/: night/index.html + night/models/ (git-ignored). Then: node tools/night-serve.js
import os, shutil, subprocess, sys
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = os.path.join(D, 'night', 'models')
subprocess.check_call([sys.executable, os.path.join(D, 'build.py')], env={**os.environ, 'CC_MODELS': O}); shutil.copyfile(os.path.join(D, 'clockwork-cadets.html'), os.path.join(D, 'night', 'index.html'))
