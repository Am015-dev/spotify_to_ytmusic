# Builds gloamwar.html (one self-contained file) and x.js (all scripts joined, for node --check). Shared kit files are inlined from ../shell.
import os, re, json, base64
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..'))
S = os.path.join(D, 'src'); SH = os.path.join(SP, 'shell')
rd = lambda p: open(p, encoding='utf-8').read()
SRC = {'gx-scenario.js': os.path.join(SH, 'gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'shell.js': os.path.join(SH, 'shell.js'), 'gx-kit.js': os.path.join(SH, 'gx-kit.js'),
       'gx-viewport.js': os.path.join(SH, 'gx-viewport.js'), 'gx-help.js': os.path.join(SH, 'gx-help.js'), 'gx-tutor.js': os.path.join(SH, 'gx-tutor.js'),
       'gx-film.js': os.path.join(SH, 'gx-film.js'), 'film.js': os.path.join(S, 'film.js'),
       'gameaudio.js': os.path.join(SP, 'audio', 'gameaudio.js'),
       'icons.js': os.path.join(S, 'icons.js'), 'names.js': os.path.join(S, 'names.js'), 'map.js': os.path.join(S, 'map.js'), 'data.js': os.path.join(S, 'data.js'), 'cards.js': os.path.join(S, 'cards.js'), 'boxes.js': os.path.join(S, 'boxes.js'),
       'engine.js': os.path.join(S, 'engine.js'), 'combat.js': os.path.join(S, 'combat.js'), 'effects.js': os.path.join(S, 'effects.js'), 'party.js': os.path.join(S, 'party.js'), 'keepers.js': os.path.join(S, 'keepers.js'), 'peoples.js': os.path.join(S, 'peoples.js'), 'small.js': os.path.join(S, 'small.js'), 'gov.js': os.path.join(S, 'gov.js'), 'siege.js': os.path.join(S, 'siege.js'), 'ai.js': os.path.join(S, 'ai.js'),
       'titleart.js': os.path.join(S, 'titleart.js'), 'land.js': os.path.join(S, 'land.js'), 'mapview.js': os.path.join(S, 'mapview.js'), 'ui.js': os.path.join(S, 'ui.js'), 'dice.js': os.path.join(S, 'dice.js'), 'sheets.js': os.path.join(S, 'sheets.js'), 'guide.js': os.path.join(S, 'guide.js'), 'tutor.js': os.path.join(S, 'tutor.js'),
       'gx-scenario-tutor.js': os.path.join(SH, 'gx-scenario-tutor.js'), 'lessons.js': os.path.join(S, 'lessons.js'), 'simple.js': os.path.join(S, 'simple.js'), 'pace.js': os.path.join(S, 'pace.js'), 'table.js': os.path.join(S, 'table.js'), 'cardart.js': os.path.join(S, 'cardart.js'), 'arc.js': os.path.join(S, 'arc.js'),
       'gx-campaign.js': os.path.join(SH, 'gx-campaign.js'), 'campaign.js': os.path.join(S, 'campaign.js'), 'story.js': os.path.join(S, 'story.js'), 'tab2.js': os.path.join(S, 'tab2.js'), 'battle.js': os.path.join(S, 'battle.js'), 'drag.js': os.path.join(S, 'drag.js'), 'director.js': os.path.join(S, 'director.js'), 'desk.js': os.path.join(S, 'desk.js'), 'troops.js': os.path.join(S, 'troops.js'), 'ask.js': os.path.join(S, 'ask.js'), 'first.js': os.path.join(S, 'first.js'), 'stages.js': os.path.join(S, 'stages.js'), 'seats.js': os.path.join(S, 'seats.js'), 'keepers-ui.js': os.path.join(S, 'keepers-ui.js'), 'peoples-ui.js': os.path.join(S, 'peoples-ui.js'), 'gov-ui.js': os.path.join(S, 'gov-ui.js'), 'siege-ui.js': os.path.join(S, 'siege-ui.js'), 'turn.js': os.path.join(S, 'turn.js'),
       'paper.js': os.path.join(S, 'paper.js'), 'paper-folk.js': os.path.join(S, 'paper-folk.js'), 'paper-lead.js': os.path.join(S, 'paper-lead.js'), 'paper-land.js': os.path.join(S, 'paper-land.js'), 'paper-map.js': os.path.join(S, 'paper-map.js'), 'look3d.js': os.path.join(S, 'look3d.js'), 'paper-page.js': os.path.join(S, 'paper-page.js'), 'paper-battle.js': os.path.join(S, 'paper-battle.js'), 'paper-cards.js': os.path.join(S, 'paper-cards.js'), 'gx-rules.js': os.path.join(SH, 'gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js'), 'gx-boxes.js': os.path.join(SH, 'gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js')}   # the paper look, asleep without ?look=paper
font = lambda fam, f: "@font-face{font-family:'%s';font-weight:400;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, base64.b64encode(open(os.path.join(S, f), 'rb').read()).decode())
css = '\n'.join(rd(os.path.join(SH, f)) for f in ('shell.css', 'gx-kit.css', 'gx-help.css', 'gx-tutor.css', 'gx-menu.css', 'gx-scenario-tutor.css', 'gx-campaign.css'))
rbcss = rd(os.path.join(SH, 'gx-rules.css'))
css = font('IM Fell English', 'fell-r.woff2') + font('IM Fell English SC', 'fell-sc.woff2') + '\n' + css
h = rd(os.path.join(S, 'head.html')).replace('/*SHELL_CSS*/', css)
ART = os.path.join(SP, '..', 'games', 'shipwreck-isle', 'media'); GA = os.path.join(S, 'art')
def art(f):  # shared painted art from Shipwreck Isle (games/shipwreck-isle/media) or our own crops in src/art, embedded as data URIs
    p = os.path.join(GA, f) if os.path.exists(os.path.join(GA, f)) else os.path.join(ART, f)
    return 'url(data:image/webp;base64,%s)' % base64.b64encode(open(p, 'rb').read()).decode()
skin = re.sub(r"ART\('([\w.-]+)'\)", lambda m: art(m.group(1)), rd(os.path.join(S, 'skin.css')))
face = lambda fam, w, f: "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, base64.b64encode(open(os.path.join(SH, 'fonts', f), 'rb').read()).decode())
menu_faces = face('Cinzel', 700, 'cinzel-700.woff2') + face('Alegreya Sans', 400, 'alegreya-sans-400.woff2') + face('Alegreya Sans', 700, 'alegreya-sans-700.woff2')   # the shelf's two menu faces, self-hosted
h = h.replace('</head>', '<style>\n' + menu_faces + skin + '\n' + rd(os.path.join(S, 'simple.css')) + '\n' + re.sub(r"ART\('([\w.-]+)'\)", lambda m: art(m.group(1)), rd(os.path.join(S, 'table.css'))) + '\n' + rd(os.path.join(S, 'byz.css')) + '\n' + rd(os.path.join(S, 'tab2.css')) + '\n' + rd(os.path.join(S, 'look.css')) + '\n' + rd(os.path.join(S, 'desk.css')) + '\n' + rd(os.path.join(S, 'stages.css')) + '\n' + rd(os.path.join(SH, 'gx-film.css')) + '\n' + rd(os.path.join(S, 'film.css')) + '\n' + rd(os.path.join(S, 'battle.css')) + '\n' + rd(os.path.join(S, 'paper.css')) + '\n' + rbcss + '\n' + rd(os.path.join(SH, 'gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css')) + '\n</style>\n</head>', 1)
body = rd(os.path.join(S, 'body.html'))
# 3D is the normal look on the laptop: three + the 3D files go into games/gloamwar/models/war3d.js, fetched through GXL3 (shell/gx-look3d.js + src/look3d.js)
import hashlib
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + '\n;\n' + '\n;\n'.join(rd(os.path.join(S, f)) for f in ('relief3d.js', 'fight3d.js', 'war3d.js')) + '\n'
M3 = os.path.join(SP, '..', 'games', 'gloamwar', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'war3d.js'), 'w', encoding='utf-8').write(look)
gwimg = {k: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(GA, k + '.webp'), 'rb').read()).decode() for k in ('terrain',)}
cardimg = {os.path.splitext(f)[0]: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(GA, 'cards', f), 'rb').read()).decode() for f in sorted(os.listdir(os.path.join(GA, 'cards'))) if f.endswith('.webp')}   # card pictures, one copy each
cardart = json.load(open(os.path.join(D, 'card-art.json'), encoding='utf-8'))
cardart.update({k[4:]: k for k in cardimg if k.startswith('own-')})   # owner card art (ART-HOWTO.md): src/art/cards/own-<card id>.webp replaces the borrowed picture
cardart = {cid: os.path.splitext(os.path.basename(p))[0] for cid, p in cardart.items()}   # card id -> picture stem
assert all(s in cardimg for s in cardart.values()), 'card picture missing: run tools/card-art.py'
SA = os.path.join(GA, 'story')   # story art slots (ASSET-SLOTS.md): src/art/story/<slot>.webp, embedded when present
storyart = {os.path.splitext(f)[0]: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(SA, f), 'rb').read()).decode() for f in sorted(os.listdir(SA)) if f.endswith('.webp')} if os.path.isdir(SA) else {}
MED = os.path.join(SP, '..', 'games', 'gloamwar', 'media')   # tabletop art slots (ASSET-SLOTS.md): files there replace the drawn figures/buildings
gwslots = {os.path.splitext(f)[0]: f for f in sorted(os.listdir(MED)) if f.lower().endswith(('.webp', '.png')) and not f.startswith('film')} if os.path.isdir(MED) else {}
body = body.replace('<script src="icons.js"></script>', '<script>var GWSLOTS=%s;var GWIMG=%s;var CARDIMG=%s;var CARDART=%s;var GWSTORYART=%s;</script>\n<script src="icons.js"></script>' % (json.dumps(gwslots), json.dumps(gwimg), json.dumps(cardimg), json.dumps(cardart), json.dumps(storyart)), 1)
films = [os.path.join(MED, n) for i in (1, 2) for n in ('film%d-laptop.mp4' % i, 'film%d-phone.mp4' % i, 'film%d.webp' % i)]
filmv = hashlib.md5(b''.join(open(q, 'rb').read() for q in films)).hexdigest()[:8] if all(map(os.path.isfile, films)) else ''   # new films get a new address; a missing one hides the button
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    js = rd(p)
    if f == 'look3d.js': js = rd(os.path.join(SH, 'gx-look3d.js')) + '\n' + js
    if f == 'campaign.js': js = 'window.CAMPAIGN=' + json.dumps(json.load(open(os.path.join(D, 'campaign.json'), encoding='utf-8')), separators=(',', ':')) + ';\n' + js
    if f == 'film.js': js = js.replace('@FV@', filmv)
    body = body.replace(tag, '<script>\n' + js.replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8]).replace('</script', '<\\/script') + '\n</script>')
for _f in (os.path.join(S, 'dev.js'), os.path.join(SH, 'gx-devreport.js')):   # dev bug notes: inert unless ?dev=1
    body = body.replace('</body>', '<script>\n' + rd(_f).replace('</script', '<\\/script') + '\n</script>\n</body>', 1)
out = h + body
open(os.path.join(D, 'gloamwar.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('gloamwar.html', len(out.encode('utf-8')), 'bytes')
