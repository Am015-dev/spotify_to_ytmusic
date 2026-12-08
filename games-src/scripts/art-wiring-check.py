#!/usr/bin/env python3
"""Art wiring proof: drop an odd-sized dummy for EVERY picture slot of a game into a temp copy of the repo, ingest, build, and check in
WebKit (iPhone Safari engine) + Chromium (phone and PC) that every picture stays inside its slot and the page throws no errors.

  python3 games-src/scripts/art-wiring-check.py gloamwar wildhaven wickdeep        # after: dummies in every slot
  python3 games-src/scripts/art-wiring-check.py --before wildhaven                # same scenes, no dummies (baseline shots)
Options: --out DIR (shots + json, default games-src/<slug>/proof/art-wiring), --scn a,b (subset of scenes), --keep (keep the temp worktree).
Needs: pillow numpy scipy, playwright + WebKit (setup line at the top of webkit-shot.js). Nothing in the real repo is changed.

Dummies cycle through 4 wrong shapes: 1024x1024, a very wide 2000x400, a very tall 400x1600, and a 1400x1000 picture with a big
transparent padding; cut-out slots get the flat green #00FF00 background the art bible asks for (keyed by ingest), so keying is tested too."""
import argparse, colorsys, json, os, shutil, subprocess, sys, tempfile, time
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SLOTS = {'gloamwar': 'games-src/gloamwar/asset-slots.json', 'wildhaven': 'games-src/wildhaven/asset-slots.json', 'wickdeep': 'games-src/wickdeep/asset-slots.json'}
BUILD = {'gloamwar': ('games-src/gloamwar', 'gloamwar.html'), 'wildhaven': ('games-src/wildhaven', 'wildhaven.html'), 'wickdeep': ('games-src/wickdeep', 'wickdeep.html')}
SHAPES = [(1024, 1024), (2000, 400), (400, 1600), 'pad']

def dummy(i, transparent):
    hue = (i * 0.137) % 1; col = tuple(int(c * 255) for c in colorsys.hsv_to_rgb(hue, 0.75, 0.9)); dark = tuple(c // 3 for c in col)
    sh = SHAPES[i % 4]
    if sh == 'pad':
        im = Image.new('RGBA', (1400, 1000), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.rectangle((60, 60, 420, 640), fill=col + (255,), outline=dark + (255,), width=14); d.line((60, 60, 420, 640), fill=dark + (255,), width=10)
        return im
    w, h = sh
    if transparent:   # one object on flat chroma green, like the prompts ask
        im = Image.new('RGB', (w, h), (0, 255, 0)); d = ImageDraw.Draw(im); m = min(w, h) // 10
        d.ellipse((m, m, w - m, h - m), fill=col, outline=dark, width=max(6, m // 3)); return im
    im = Image.new('RGB', (w, h), col); d = ImageDraw.Draw(im); b = max(10, min(w, h) // 25)
    d.rectangle((0, 0, w - 1, h - 1), outline=dark, width=b); d.line((0, 0, w, h), fill=dark, width=b); d.line((0, h, w, 0), fill=dark, width=b)
    d.ellipse((w / 2 - min(w, h) / 4, h / 2 - min(w, h) / 4, w / 2 + min(w, h) / 4, h / 2 + min(w, h) / 4), outline=(255, 255, 255), width=b)
    return im

def run(cmd, cwd, **kw):
    r = subprocess.run(cmd, cwd=cwd, shell=isinstance(cmd, str), capture_output=True, text=True, **kw)
    if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:]); raise SystemExit(f'failed: {cmd}')
    return r.stdout

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('slugs', nargs='+'); ap.add_argument('--before', action='store_true'); ap.add_argument('--out'); ap.add_argument('--scn', default='')
    ap.add_argument('--keep', action='store_true'); ap.add_argument('--port', type=int, default=8790); a = ap.parse_args()
    wt = tempfile.mkdtemp(prefix='artwire-'); shutil.rmtree(wt)
    run(['git', 'worktree', 'add', '--detach', wt, 'HEAD'], ROOT)
    # uncommitted edits to the files this check exercises are copied in, so the check runs on the working tree
    for f in run(['git', 'diff', '--name-only', 'HEAD'], ROOT).split():
        if os.path.exists(os.path.join(ROOT, f)): shutil.copy(os.path.join(ROOT, f), os.path.join(wt, f))
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '--bind', '127.0.0.1', '--directory', os.path.join(wt, 'games')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ok = True
    try:
        for slug in a.slugs:
            slots = json.load(open(os.path.join(wt, SLOTS[slug]), encoding='utf-8'))['slots']
            if not a.before:
                inbox = os.path.join(wt, 'assets-inbox', slug); os.makedirs(inbox, exist_ok=True)
                for i, s in enumerate(slots): dummy(i, s['transparent']).save(os.path.join(inbox, s['stem'] + '.png'))
                out = run([sys.executable, 'games-src/scripts/ingest-assets.py', '--slug', slug, '--no-wiring'], wt)
                lines = [l for l in out.splitlines() if l[:4] in ('PASS', 'WARN', 'FAIL')]
                print(f'{slug}: {len(slots)} dummies, ingest PASS {sum(l.startswith("PASS") for l in lines)} WARN {sum(l.startswith("WARN") for l in lines)} FAIL {sum(l.startswith("FAIL") for l in lines)}')
                left = [f for f in os.listdir(inbox) if f.endswith('.png')]
                if left: print(f'  not taken by ingest: {left[:10]}'); ok = False
            d, html = BUILD[slug]; run([sys.executable, 'build.py'], os.path.join(wt, d))
            shutil.copy(os.path.join(wt, d, html), os.path.join(wt, 'games', slug, 'index.html'))
            out = a.out or os.path.join(ROOT, 'games-src', slug, 'proof', 'art-wiring'); os.makedirs(out, exist_ok=True)
            env = dict(os.environ, PLAYWRIGHT_BROWSERS_PATH=os.environ.get('ART_PW_BROWSERS', '/tmp/pwwk'),
                       NODE_PATH=os.environ.get('NODE_PATH') or subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())
            cmd = ['node', os.path.join(ROOT, 'games-src/scripts/art-wiring.js'), slug, '--base', f'http://127.0.0.1:{a.port}', '--out', out, '--tag', 'before' if a.before else 'after'] + (['--scn', a.scn] if a.scn else [])
            r = subprocess.run(cmd, env=env, text=True, capture_output=True); print(r.stdout[-6000:], r.stderr[-800:])
            ok = ok and r.returncode == 0
    finally:
        srv.terminate()
        if not a.keep: run(['git', 'worktree', 'remove', '--force', wt], ROOT)
        else: print('worktree kept:', wt)
    print('ART WIRING:', 'PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
