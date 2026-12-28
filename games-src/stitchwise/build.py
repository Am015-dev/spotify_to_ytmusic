# Builds stitchwise.html (one self-contained file) and x.js (all scripts joined, for node --check). Paths are repo-relative.
import os, re, json, glob
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..')); REPO = os.path.abspath(os.path.join(SP, '..'))
S = os.path.join(D, 'src')
rd = lambda p: open(p, encoding='utf-8').read()
man = json.load(open(os.path.join(D, 'assets.json'), encoding='utf-8'))
media = os.path.join(REPO, 'games', 'stitchwise', 'media')
stems = {i['stem'] for i in man['items']}
have = sorted(s for s in (os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(media, '*.webp'))) if s in stems)
music = sorted(os.path.basename(f) for f in glob.glob(os.path.join(REPO, 'games', 'stitchwise', 'music', '*.mp3')))
pre = 'window.SW_ASSETS=' + json.dumps({'items': [{k: i[k] for k in ('stem', 'kind', 'w', 'h', 'ratio', 'alpha', 'wave')} for i in man['items']]}, separators=(',', ':')) + ';window.SW_HAVE=' + json.dumps(have) + ';window.SW_MUSIC=' + json.dumps(music) + ';\n'
sh = lambda f: os.path.join(SP, 'shell', f)
camp = 'window.CAMPAIGN = ' + json.dumps(json.load(open(os.path.join(D, 'campaign.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';'
SRC = {'gx-scenario.js': sh('gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'shell.js': sh('shell.js'), 'gx-kit.js': sh('gx-kit.js'), 'gx-viewport.js': sh('gx-viewport.js'), 'gx-help.js': sh('gx-help.js'), 'gx-tutor.js': sh('gx-tutor.js'),
       'campaign-data.js': None, 'gx-music.js': sh('gx-music.js'), 'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js'), 'data.js': os.path.join(S, 'data.js'), 'engine.js': os.path.join(S, 'engine.js'), 'solo.js': os.path.join(S, 'solo.js'), 'ai.js': os.path.join(S, 'ai.js'), 'art.js': os.path.join(S, 'art.js')}
SRC['extras.js'] = os.path.join(S, 'extras.js')   # the small ribbon and the paper rival at the table
SRC['stages.js'] = os.path.join(S, 'stages.js')   # the first game in four stages
SRC['gx-rules.js'] = sh('gx-rules.js'); SRC['rules.js'] = os.path.join(S, 'rules.js')   # the rules book
SRC['gx-boxes.js'] = sh('gx-boxes.js'); SRC['boxpage.js'] = os.path.join(S, 'boxpage.js')   # Boxes and cards
SRC['journey-story.js'] = os.path.join(S, 'journey-story.js')   # the story of the journey (STORY-JOURNEY.md)
SRC['cloth.js'] = os.path.join(S, 'cloth.js'); SRC['fabric.js'] = os.path.join(S, 'fabric.js')   # the fabric look
SRC['journey.json'] = os.path.join(D, 'journey.json'); SRC['journey-core.js'] = os.path.join(S, 'journey-core.js')   # the journey: data, pure progress core, map, table
SRC['gx-look3d.js'] = sh('gx-look3d.js'); SRC['look3d.js'] = os.path.join(S, 'look3d.js')   # 3D is the normal look: the loader; the rest goes into models/quilt3d.js below
SRC['journey-scene.js'] = os.path.join(S, 'journey-scene.js'); SRC['journey-map.js'] = os.path.join(S, 'journey-map.js'); SRC['journey-ui.js'] = os.path.join(S, 'journey-ui.js'); SRC['journey-looks.js'] = os.path.join(S, 'journey-looks.js'); SRC['journey-screens.js'] = os.path.join(S, 'journey-screens.js'); SRC['journey-stall.js'] = os.path.join(S, 'journey-stall.js')
for n in range(1, 9):
    p = os.path.join(S, 'ui%d.js' % n)
    if os.path.exists(p): SRC['ui%d.js' % n] = p
css = '\n'.join(rd(sh(f)) for f in ('shell.css', 'gx-kit.css', 'gx-help.css', 'gx-tutor.css'))
SLIM = ('cloth.js', 'fabric.js', 'art.js', 'engine.js', 'solo.js', 'ai.js', 'extras.js', 'ui1.js', 'ui2.js', 'ui3.js', 'ui4.js', 'journey-core.js', 'journey-scene.js', 'journey-map.js', 'journey-ui.js', 'journey-stall.js', 'journey-looks.js')
def slim(t):   # these files travel without comments, indents and line ends
    t = re.sub(r'(?m)^\s*/\*(?:(?!\*/)[\s\S])*\*/', '', t); t = re.sub(r'(?m)(^|\s)//\s.*$', '', t); return re.sub(r'\n\s*', '\n', t)
TOK = r"""('(?:\\.|[^'\\\n])*'|(?<=[(,=] )/(?![ */])(?:\\.|\[[^\]\n]*\]|[^/\\\n])+/\w*|(?<=\()/(?![ */])(?:\\.|\[[^\]\n]*\]|[^/\\\n])+/\w*)"""
def tight(t):   # the story also travels without the blanks round signs; strings and patterns stay as they are
    def code(p): p = re.sub(r' ?([=*/%<>!?:;,{}()\[\]|&]) ?', r'\1', p); p = re.sub(r'(?<![+-]) ?\+ ?(?![+-])', '+', p); p = re.sub(r'(?<=[\w)\]]) - (?=[\w(.])', '-', p); p = re.sub(r'(?<![\w.])function\(([^)]*)\)\{', r'(\1)=>{', p); return re.sub(r'(?<=[;{},])\n', '', p).replace(';}', '}')   # none of its functions uses 'this'
    def text(p): return re.sub(r'(?<=[\dA-Za-z]) -(?=[\d.])', '-', p) if re.match(r"'[MhvHVLQaZ \d.-][-MhvHVLQTCaZqclz \d.]*'$", p) and re.search('[A-Za-z]', p) else p   # svg paths
    return ''.join(text(p) if i % 2 else code(p) for i, p in enumerate(re.split(TOK, slim(t))))
h = slim(rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', 'SHELL_CSS_HERE')).replace('SHELL_CSS_HERE', slim(css))
face = lambda w: "@font-face{font-family:'Stitch Sans';font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (w, __import__('base64').b64encode(open(os.path.join(D, 'font', 'as-%d.woff2' % w), 'rb').read()).decode())   # subset of shell/fonts, OFL
h = h.replace('</head>', '<style>\n' + face(400) + face(700) + '\n' + slim(rd(os.path.join(S, 'fabric.css'))) + slim(rd(os.path.join(S, 'journey-story.css'))) + slim(rd(os.path.join(S, 'journey.css'))) + slim(rd(os.path.join(S, 'journey-screens.css'))) + slim(rd(os.path.join(S, 'journey-stall.css'))) + slim(rd(os.path.join(S, 'extras.css'))) + slim(rd(os.path.join(S, 'table.css'))) + slim(rd(sh('gx-rules.css'))) + slim(rd(sh('gx-boxes.css'))) + slim(rd(os.path.join(S, 'boxpage.css'))) + '\n</style>\n</head>')
body = rd(os.path.join(S, 'body.html')).replace('<script src="art.js"></script>', '<script src="gameaudio.js"></script>\n<script src="art.js"></script>')
for f in re.findall(r'<script src="([^"]+)"></script>', body):
    tag = '<script src="%s"></script>' % f
    if f not in SRC: body = body.replace(tag + '\n', ''); continue
    src = camp if f == 'campaign-data.js' else 'window.JOURNEY=' + json.dumps(json.load(open(SRC[f], encoding='utf-8')), separators=(',', ':'), ensure_ascii=False) + ';' if f == 'journey.json' else rd(SRC[f])
    if f in SLIM: src = slim(src)
    if f == 'data.js': src = pre + src
    if f == 'journey-story.js': src = 'window.JSTORY=' + re.sub(r'"(\w+(?:\(\w+\))?): ', r'"\1:', json.dumps(json.load(open(os.path.join(D, 'journey-story.json'), encoding='utf-8')), separators=(',', ':'), ensure_ascii=False).replace(' | ', '|')) + ';\n' + tight(rd(SRC[f]))
    body = body.replace(tag, '<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
body = body.replace('</body>', '<script>\n' + rd(os.path.join(S, 'dev.js')) + '\n</script>\n<script>\n' + rd(sh('gx-devreport.js')) + '\n</script>\n</body>', 1)   # dev bug notes: inert unless ?dev=1
# the 3D look: three + the 3D files go into games/stitchwise/models/quilt3d.js, fetched after the title (src/look3d.js)
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + rd(os.path.join(S, 'cloth3d.js')) + '\n;\n' + rd(os.path.join(S, 'quilt3d.js')) + '\n;\n' + rd(os.path.join(S, 'map3d.js'))
M = os.path.join(REPO, 'games', 'stitchwise', 'models'); os.makedirs(M, exist_ok=True); open(os.path.join(M, 'quilt3d.js'), 'w', encoding='utf-8').write(look)
body = body.replace('@V@', __import__('hashlib').md5(look.encode()).hexdigest()[:8])
out = h + body
out = out.replace('__GX_BUILD_MD5__', __import__('hashlib').md5(out.encode('utf-8')).hexdigest())
open(os.path.join(D, 'stitchwise.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('stitchwise.html', len(out.encode('utf-8')), 'bytes;', len(have), 'pictures present')
