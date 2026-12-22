#!/usr/bin/env python3
"""What is true NOW, measured, for the answers to the owner. Run it before any sentence about live, published, blocked, pushed, ready.
usage (from games-src): python3 scripts/facts.py [slug ...]      no slug = all games. About 20 seconds. Writes nothing."""
import hashlib, pathlib, re, subprocess, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
SRC = pathlib.Path(__file__).resolve().parent.parent; ROOT = SRC.parent
BR = 'origin/alex/brave-carson-rbpmlk'; LIVE = 'https://am015-dev.github.io/spotify_to_ytmusic/'
def git(*a, t=40):
    r = subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, timeout=t); return r.stdout.strip() if r.returncode == 0 else '?'
def when(ts): return time.strftime('%d %b %H:%M', time.gmtime(int(ts))) if ts.isdigit() else '?'
print('FACTS at', time.strftime('%d %b %H:%M UTC', time.gmtime()))
f = subprocess.run(['git', 'fetch', '-q', 'origin', 'alex/brave-carson-rbpmlk'], cwd=ROOT, timeout=60).returncode
print('branch fetched' if f == 0 else 'FETCH FAILED: everything about the branch below may be old')
dirs = dict(re.findall(r'^(\S+)\s+cd games-src/(\S+?)(?:/game)? &&', subprocess.run([sys.executable, 'scripts/build-all.py', '--list'], cwd=SRC, capture_output=True, text=True).stdout, re.M))
slugs = sys.argv[1:] or sorted(d for d in dirs if (ROOT / 'games' / d / 'index.html').exists())
def one(s):
    try: live = hashlib.md5(urllib.request.urlopen(LIVE + s + '/', timeout=20).read()).hexdigest()
    except Exception as e: return '%-18s live page NOT READ (%s)' % (s, type(e).__name__)
    blob = subprocess.run(['git', 'show', BR + ':games/' + s + '/index.html'], cwd=ROOT, capture_output=True).stdout
    page = git('log', '-1', '--format=%ct', BR, '--', 'games/%s/index.html' % s); src = git('log', '-1', '--format=%ct', BR, '--', 'games-src/' + dirs.get(s, s))
    n = git('rev-list', '--count', '--no-merges', '--since=' + page, BR, '--', 'games-src/' + dirs.get(s, s)) if page.isdigit() else '?'
    return '%-18s live %s | page of %s | source last %s, %s newer commits NOT live' % (s, '= branch' if hashlib.md5(blob).hexdigest() == live else 'DIFFERS from branch', when(page), when(src), n)
with ThreadPoolExecutor(8) as ex: print('\n'.join(ex.map(one, slugs)))
print('\nWENT LIVE BY ITSELF in the last 24 h (every push that touches games/ is published):')
print(git('log', BR, '--no-merges', '--since=24 hours ago', '--date=format:%d %b %H:%M', '--format=%h %ad %s', '--shortstat', '--', 'games/')[:1800] or 'nothing')
print('\nSIDE BRANCHES (unfinished work saved):', git('ls-remote', '--heads', 'origin', 'saved/*') or 'none')
def up(p):
    try: urllib.request.urlopen('http://localhost:%d' % p, timeout=4); return 'up'
    except urllib.error.HTTPError: return 'up'
    except Exception: return 'DOWN'
print('LOCAL: test server 8780', up(8780), '| play browser 8793', up(8793))
print('\nDEPLOY TRIES (games-src/DEPLOYS.md, newest first):'); print('\n'.join((SRC / 'DEPLOYS.md').read_text().split('\n')[4:8]))
