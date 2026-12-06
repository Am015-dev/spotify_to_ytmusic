# Rename from the names table (src/names.js NAMES.old): rewrites player-facing text only.
# JS/HTML files: only inside string literals and only literals that read as text (contain a space or start with a capital),
# so ids and keys like 'taint' or k: 'taint' stay. JSON: string values only. Markdown: everywhere.
# python3 tools/rename.py [--dry]   (prints counts per file)
import re, json, os, sys
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(D, 'src', 'names.js'), encoding='utf-8').read()
pairs = re.findall(r"\['([^']+)', '([^']+)'\]", src[src.index('old:'):])
DRY = '--dry' in sys.argv
def sub_text(t):
    n = 0
    for a, b in pairs:
        pat = r'(?<![A-Za-z_#./=\'"-])' + re.escape(a) + r'(?![a-z_=-])'   # not inside ids, classes, attributes
        t, k = re.subn(pat, b, t); n += k
    return t, n
LIT = re.compile(r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\"")
def sub_js(code):
    total = [0]
    def f(m):
        s = m.group(0); body = s[1:-1]
        if not (' ' in body or re.match(r'[A-Z]', body)): return s
        if re.match(r'\s*[#.\[]', body) or 'pa-' in body or '[data-' in body: return s   # css selectors and class names
        nb, k = sub_text(body); total[0] += k; return s[0] + nb + s[-1]
    out = LIT.sub(f, code); return out, total[0]
def sub_json(o, c):
    if isinstance(o, str):
        if not (' ' in o or re.match(r'[A-Z]', o)): return o   # ids and keys stay
        t, k = sub_text(o); c[0] += k; return t
    if isinstance(o, list): return [sub_json(x, c) for x in o]
    if isinstance(o, dict): return {k: sub_json(v, c) for k, v in o.items()}
    return o
SKIP = {'names.js', 'map.js', 'icons.js', 'titleart.js'}
files = [os.path.join(D, 'src', f) for f in sorted(os.listdir(os.path.join(D, 'src'))) if f.endswith(('.js', '.html')) and f not in SKIP]
files += [os.path.join(D, 'tools', 'story_data.py')]
files += [os.path.join(D, f) for f in sorted(os.listdir(D)) if f.endswith('.js') and f != 'x.js'] + [os.path.join(D, 'tools', f) for f in sorted(os.listdir(os.path.join(D, 'tools'))) if f.endswith('.js') and f not in ('names-test.js', 'pace-probe.js', 'rename.py', 'genmap.js')]
for p in files:
    t = open(p, encoding='utf-8').read(); nt, k = sub_js(t)
    if k: print(k, os.path.relpath(p, D)); DRY or open(p, 'w', encoding='utf-8').write(nt)
for f in ('campaign.json',):
    p = os.path.join(D, f); o = json.load(open(p, encoding='utf-8')); c = [0]; no = sub_json(o, c)
    if c[0]: print(c[0], f); DRY or open(p, 'w', encoding='utf-8').write(json.dumps(no, ensure_ascii=False, indent=1) + '\n')
for f in ('ART-MAP.md', 'ASSET-SLOTS.md', 'COMPONENTS.md', 'STORY-BIBLE.md'):
    p = os.path.join(D, f); t, k = sub_text(open(p, encoding='utf-8').read())
    if k: print(k, f); DRY or open(p, 'w', encoding='utf-8').write(t)
