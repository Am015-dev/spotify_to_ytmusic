#!/usr/bin/env python3
"""Dead relative links in knowledge/*.md: list them, exit 1. Web links and #anchors are not checked."""
import pathlib, re, sys, urllib.parse

root = pathlib.Path(__file__).resolve().parents[2] / 'knowledge'
bad = []
for page in sorted(root.rglob('*.md')):
    text = re.sub(r'```.*?```|`[^`\n]*`', '', page.read_text(encoding='utf-8'), flags=re.S)
    for link in re.findall(r'\]\(<?([^)\s>]+)', text):
        target = urllib.parse.unquote(link.split('#')[0])
        if target and not re.match(r'[a-z][a-z0-9+.-]*:', link) and not (page.parent / target).exists():
            bad.append(f'{page.relative_to(root.parent)}: {link}')
print('\n'.join(bad) or 'no dead links')
sys.exit(1 if bad else 0)
