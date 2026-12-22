"""The old style rules, put into two CSS layers: plain rules, then the ones marked !important (as plain ones). Rules outside the layers
(comic.css) always win over both, whatever their selectors, so no new rule needs !important."""
import re
def _split(body, seps):
    out, cur, dep, q = [], '', 0, None
    for i, ch in enumerate(body):
        if q:
            cur += ch
            if ch == q and body[i - 1] != '\\': q = None
            continue
        if ch in '"\'': q = ch
        elif ch == '(': dep += 1
        elif ch == ')': dep -= 1
        if ch in seps and dep <= 0: out.append(cur); cur = ''
        else: cur += ch
    if cur.strip(): out.append(cur)
    return out
def _blocks(css):
    """yields (prelude, body or None)"""
    i, n, pre = 0, len(css), ''
    q, dep = None, 0
    while i < n:
        ch = css[i]
        if q:
            pre += ch
            if ch == q: q = None
        elif ch in '"\'': q = ch; pre += ch
        elif ch == ';' and not pre.count('(') > pre.count(')'):
            yield pre.strip(), None; pre = ''
        elif ch == '{':
            j, d, qq = i + 1, 1, None
            while d and j < n:
                c = css[j]
                if qq:
                    if c == qq: qq = None
                elif c in '"\'': qq = c
                elif c == '{': d += 1
                elif c == '}': d -= 1
                j += 1
            yield pre.strip(), css[i + 1:j - 1]; pre = ''; i = j; continue
        elif ch == '}': pass
        else: pre += ch
        i += 1
def _walk(css):
    a, b = [], []
    for pre, body in _blocks(css):
        if body is None:
            if pre: a.append(pre + ';')
        elif re.match(r'@(media|supports|container)', pre):
            x, y = _walk(body)
            if x: a.append(pre + '{' + x + '}')
            if y: b.append(pre + '{' + y + '}')
        elif pre.startswith('@'): a.append(pre + '{' + body + '}')
        else:
            ds = [d.strip() for d in _split(body, ';') if d.strip()]
            nn = [d for d in ds if not re.search(r'!\s*important\s*$', d)]
            im = [re.sub(r'\s*!\s*important\s*$', '', d) for d in ds if re.search(r'!\s*important\s*$', d)]
            if nn: a.append(pre + '{' + ';'.join(nn) + '}')
            if im: b.append(pre + '{' + ';'.join(im) + '}')
    return ''.join(a), ''.join(b)
def layered(css):
    a, b = _walk(re.sub(r'/\*.*?\*/', '', css, flags=re.S))
    return '@layer old,oldi;\n@layer old{' + a + '}\n@layer oldi{' + b + '}\n'
