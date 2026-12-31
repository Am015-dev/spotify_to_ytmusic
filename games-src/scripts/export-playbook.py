#!/usr/bin/env python3
"""Playbook + wiki + skills + code as one zip for other projects (owner, 28 Dec). usage: export-playbook.py <out.zip>
Links inside the package are rewritten; links to things that stay here become plain words. Never packs archive/ or the pages of single games."""
import os, pathlib, re, shutil, sys, tempfile, urllib.parse, zipfile
R = pathlib.Path(__file__).resolve().parents[2]; K = R / 'knowledge'; G = R / 'games-src'; C = R / '.claude/skills'; NAME = 'game-playbook-and-wiki'
out = pathlib.Path(sys.argv[1]).resolve(); T = pathlib.Path(tempfile.mkdtemp()) / NAME; T.mkdir()
def pack(files, base):   # files: {source: place in the package}
    M = {s.resolve(): base / d for s, d in files.items()}
    for s, d in M.items():
        d.parent.mkdir(parents=True, exist_ok=True)
        if s.suffix != '.md': shutil.copy(s, d); continue
        def link(m):
            t = m[2]
            if re.match(r'[a-z][a-z0-9+.-]*:|#', t): return m[0]
            p, _, a = t.partition('#'); q = (s.parent / urllib.parse.unquote(p)).resolve()
            if q in M: return f'[{m[1]}]({os.path.relpath(M[q], d.parent)}{"#" + a if a else ""})'
            return m[1]
        x = re.sub(r'\[([^\]\n]*)\]\(<?([^)\s>]+)>?\)', link, s.read_text('utf8'))
        for a, b in (('games-src/PROMPTS-FILM-LOOK.md', 'PROMPTS-FILM-LOOK.md'), ('games-src/PLAYBOOK-', 'PLAYBOOK-'), ('.claude/skills/film-look/', 'skills/film-look/')): x = x.replace(a, b)
        x = re.sub(r'session_0\w{10,}', '(a session)', x); x = re.sub(r'\bAlex\b(?!/)', 'the owner', x)
        d.write_text(x, 'utf8')
look = {p: p.name for p in K.glob('3d-look/*.md')}
plays = [G / f for f in ('PLAYBOOK-FILM-LOOK.md', 'PROMPTS-FILM-LOOK.md', 'PLAYBOOK-MISTAKES.md', 'BRIEF-TEMPLATE.md', 'BRIEF-GAMEFEEL.md', 'BOARD-FEEL.md', 'STORY-BIBLE-STANDARD.md', 'UI-BAR.md') if (G / f).exists()]
wiki = {**{p: 'wiki/' + p.name for p in K.glob('*.md')}, **{p: 'wiki/playbooks/playbook/' + p.name for p in G.glob('playbook/*.md')}, **{p: 'wiki/3d-look/' + n for p, n in look.items()}, **{p: 'wiki/sources/' + p.name for p in K.glob('sources/*.md')}, **{p: 'wiki/playbooks/' + p.name for p in plays}}
pack(wiki, T)
s = T / 'wiki/START.md'; x = s.read_text('utf8'); x = re.sub(r'^\| know where a game stands.*\n', '', x, flags=re.M); x = re.sub(r'\n`archive/` holds.*', '', x)
s.write_text(x.replace('# Knowledge of the Game Night Shelf: start here', '# Wiki: start here').replace('| avoid what went wrong', '| read the long playbooks and the prompts word for word | [Film look](playbooks/PLAYBOOK-FILM-LOOK.md), [prompts](playbooks/PROMPTS-FILM-LOOK.md), [mistakes](playbooks/PLAYBOOK-MISTAKES.md), [brief](playbooks/BRIEF-TEMPLATE.md) |\n| avoid what went wrong'), 'utf8')
f = C / 'film-look'; pack({f / 'SKILL.md': 'SKILL.md', **{p: 'wiki/' + n for p, n in look.items()}, G / 'PROMPTS-FILM-LOOK.md': 'PROMPTS-FILM-LOOK.md', G / 'PLAYBOOK-FILM-LOOK.md': 'PLAYBOOK-FILM-LOOK.md', **{p: 'code/' + p.name for p in (f / 'code').iterdir()}}, T / 'skills/film-look')
for n in ('fun-game-design', 'game-look', 'boardgame-builder'): pack({p: str(p.relative_to(C / n)) for p in (C / n).rglob('*') if p.is_file() and '__pycache__' not in p.parts}, T / 'skills' / n)
code = [p for pat in ('nightrun/film/*.js', 'nightrun/film/actor-fleet-test/*.py', 'nightrun/film/actor-fleet-test/actor-fleet-sheet.js', 'nightrun/film/*.py', 'nightrun/parts/render/film.js', 'nightrun/qa/film-grey-rec.js', 'overdrive-film/*.js', 'overdrive-film/next/*.js', 'overdrive-film/next/build.py', 'overdrive-film/next/track-shoot.cjs', 'redline-rally/film-code/*', 'redline-rally/film/*.py', 'rumpus-cup/look/*.js', 'crumb-robbery/film/film.js', 'crumb-robbery/film/bake/*.py', 'hoardbreakers/src/fold3d.js', 'hoardbreakers/src/cave3d.js', 'xw/film-*.js', 'scripts/make-test-pages.py', 'scripts/test-report.js', 'scripts/watch-video.py') for p in G.glob(pat)]
pack({p: 'code/' + str(p.relative_to(G)) for p in code if p.is_file() and p.suffix in ('.js', '.py', '.cjs', '.html') and p.stat().st_size < 200000 and not re.search(r'test\.js$', p.name)}, T)
shutil.copy(f / 'code/LICENSE-cab-9-chase', T / 'code/LICENSE-cab-9-chase'); shutil.copy(K / '3d-look/11-our-code.md', T / 'code/README.md')
for n, p in (('overdrive-before-after', 'overdrive-film/next/proof/base-before-after.jpg'), ('overdrive-tracks', 'overdrive-film/next/proof/track-before-after.jpg'), ('space-laptop', 'xw/proof/film/space-laptop.jpg'), ('space-phone', 'xw/proof/film/space-phone.jpg'), ('phone-screen-calm', 'hoardbreakers/proof/calm/calm-phone.jpg')):
    if (G / p).exists(): (T / 'pictures').mkdir(exist_ok=True); shutil.copy(G / p, T / f'pictures/{n}.jpg')
for n in ('START-HERE.md', 'PLAYBOOK.md'): shutil.copy(G / 'export' / n, T / n)
bad = []
for p in T.rglob('*.md'):   # every link inside must lead somewhere, nothing private may leave
    x = re.sub(r'```.*?```|`[^`\n]*`', '', p.read_text('utf8'), flags=re.S)
    for l in re.findall(r'\]\(<?([^)\s>]+)', x):
        if not re.match(r'[a-z][a-z0-9+.-]*:|#', l) and not (p.parent / urllib.parse.unquote(l.split('#')[0])).exists(): bad.append(f'{p.relative_to(T)}: {l}')
for p in T.rglob('*'):
    if p.is_file() and p.suffix != '.jpg' and (m := re.search(r'[\w.-]+@[\w-]+\.(com|net|org|de|gr)\b|session_0\w{10,}|\b(ghp|sk-ant|AIza)[\w-]{12,}|\bAlex\b', p.read_text('utf8', 'ignore'))): bad.append(f'private? {p.relative_to(T)}: {m[0][:12]}...')
print('\n'.join(bad) or 'links and privacy ok')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(T.rglob('*')):
        if p.is_file(): z.write(p, f'{NAME}/{p.relative_to(T)}')
print(out, out.stat().st_size // 1024, 'KB', sum(p.is_file() for p in T.rglob('*')), 'files'); shutil.rmtree(T.parent); sys.exit(bool(bad))
