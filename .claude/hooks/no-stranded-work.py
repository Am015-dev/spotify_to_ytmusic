#!/usr/bin/env python3
"""Stop hook: a cloud session does not end with commits that exist nowhere else (22 Dec: two finished games waited hours for a "yes, push").
Says it once per turn; the second stop goes through."""
import json, os, subprocess, sys
try: d = json.load(sys.stdin)
except Exception: d = {}
if d.get('stop_hook_active') or os.environ.get('CLAUDE_CODE_REMOTE') != 'true': sys.exit(0)
if any((t or {}).get('type') in ('subagent', 'workflow') for t in d.get('background_tasks') or []): sys.exit(0)
try:
    r = subprocess.run(['git', 'log', '--oneline', '-20', '--since=24 hours ago', 'HEAD', '--branches', '--not', '--remotes'], capture_output=True, text=True, timeout=20,
                       cwd=os.environ.get('CLAUDE_PROJECT_DIR') or None)
except Exception: sys.exit(0)
n = len(r.stdout.split('\n')) - 1 if r.returncode == 0 else 0
if n > 0:
    print(json.dumps({'decision': 'block', 'reason': '%d commit(s) exist only in this container. Do not ask whether to push: that is decided. '
        'Gate no worse than before you started: fetch, merge and push to alex/brave-carson-rbpmlk. Gate worse or unsure: '
        'games-src/scripts/save-work.sh <slug> "<what fails>" puts it on a side branch, always allowed. If a push itself is refused, do not try another way; '
        'say so in the report. Then end with a report, never with a question.' % n}))
