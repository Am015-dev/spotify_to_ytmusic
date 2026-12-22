#!/usr/bin/env python3
"""PostToolUse on WrapUp (the last call before the closing message): puts games-src/ANSWER-CHECK.md in front of the writer. Never blocks."""
import json, os, pathlib, sys
try: sys.stdin.read()
except Exception: pass
p = pathlib.Path(os.environ.get('CLAUDE_PROJECT_DIR') or '.') / 'games-src' / 'ANSWER-CHECK.md'
if p.exists(): print(json.dumps({'hookSpecificOutput': {'hookEventName': 'PostToolUse', 'additionalContext': p.read_text()}}))
