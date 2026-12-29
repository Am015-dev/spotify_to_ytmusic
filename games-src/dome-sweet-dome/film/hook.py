# The baked table instead of the 3D one: takes the finished page parts of build.py and changes only what is seen. Every replacement must fit exactly once.
import glob, hashlib, json, os, shutil
def dress(D, OUT, css, tags, JS, esc):
    F = os.path.join(D, 'film'); A = os.path.join(F, 'art'); rd = lambda *p: open(os.path.join(*p), encoding='utf-8').read(); files = sorted(glob.glob(os.path.join(A, '*.webp'))); ver = hashlib.md5(b''.join(open(f, 'rb').read() for f in files)).hexdigest()[:8]
    def swap(t, a, b): assert t.count(a) == 1, (t.count(a), a[:70]); return t.replace(a, b)
    for f in files: shutil.copyfile(f, os.path.join(OUT, os.path.basename(f)))
    N = os.path.join(F, 'real'); real = 'null'   # the pictures of film/trace; ?look=shelf shows the ones before
    if os.path.exists(os.path.join(N, 'film.json')):
        real = rd(N, 'film.json'); more = sorted(glob.glob(os.path.join(N, '*.webp'))); os.makedirs(os.path.join(OUT, 'real'), exist_ok=True); ver = hashlib.md5(b''.join(open(f, 'rb').read() for f in files + more)).hexdigest()[:8]
        for f in more: shutil.copyfile(f, os.path.join(OUT, 'real', os.path.basename(f)))
    if os.path.exists(os.path.join(OUT, 'three.min.js')): os.remove(os.path.join(OUT, 'three.min.js'))
    tags = swap(tags, esc(rd(D, 'src', 'layout.js')), rd(F, 'layout.js')); a = tags.index('<script type="text/plain" id="three-src">'); b = tags.index('</script>', a) + 9; tags = tags[:a] + '<script>\nwindow.THREE = 1; window.DSD_VER = "%s"; window.DSD_FILM = %s; window.DSD_REAL = %s; if (window.DSD_REAL && !/[?&]look=shelf/.test(location.search)) document.documentElement.classList.add("real");\n%s\n</script>' % (ver, rd(A, 'film.json'), real, esc(rd(F, 'stage.js'))) + tags[b:]
    a = tags.index("var s = document.createElement('script'); s.src = 'three.min.js'"); b = tags.index('document.body.appendChild(s); }', a); tags = tags[:a] + 'DSDTitle.table3d(); }' + tags[b + len('document.body.appendChild(s); }'):]
    tags = swap(tags, 'three.js (MIT), the letters', 'the letters'); tags = swap(tags, "[[true, '3D'], [false, 'Flat']]", "[[true, 'Shelf'], [false, 'Flat']]")
    return css.replace('toys.webp?v=', 'toys.webp?f=' + ver + '&v=') + rd(F, 'style.css') + ('.real .pic:not(.none){background-image:url(real/toys.webp?v=%s)}\n' % ver + rd(F, 'real.css').replace('VER', ver) if real != 'null' else ''), tags
