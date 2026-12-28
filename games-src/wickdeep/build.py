# Builds wickdeep.html (one self-contained file) and x.js (all scripts joined, for node --check).
# Shelf shell inlined from games-src/shell (never copied): gx-scenario, shell.js + gx-kit + gx-viewport, plus gameaudio.
import os, re, base64, json, hashlib
D = os.path.dirname(os.path.abspath(__file__)); SP = os.path.abspath(os.path.join(D, '..'))
S = os.path.join(D, 'src')
rd = lambda p: open(p, encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
parts = sorted((f for f in os.listdir(S) if re.match(r'ui\d+\.js$', f)), key=lambda f: int(re.findall(r'\d+', f)[0]))
open(os.path.join(D, 'ui.js'), 'w', encoding='utf-8').write(''.join(rd(os.path.join(S, f)) for f in parts))
# Doorkick Dungeon painted portraits (art/dk, made by art/make-dk.py), inlined as data URIs
DKD = os.path.join(D, 'art', 'dk')
dk = {f[:-5]: 'data:image/webp;base64,' + b64(os.path.join(DKD, f)) for f in sorted(os.listdir(DKD)) if f.endswith('.webp')}
# owner art slots (ASSET-SLOTS.md, filled by ingest-assets.py): art/own/<slot>.webp replaces the borrowed picture of that id; a missing slot keeps it
OWN = os.path.join(D, 'art', 'own')
own = {f[:-5]: 'data:image/webp;base64,' + b64(os.path.join(OWN, f)) for f in sorted(os.listdir(OWN)) if f.endswith('.webp')} if os.path.isdir(OWN) else {}
for s, u in own.items():
    if s.split('-')[0] in ('hero', 'sum', 'mon', 'boss', 'item', 'el', 'cond', 'tile'): dk['own-' + s] = u
if 'tile-floor' in own: dk['floor'] = own['tile-floor']
ownt = {}   # figure and prop slots present: the page points D.HERO/SUMMON/MON/BOSS[id].tile and TILE at them (patch at the end of ui.js)
for s in own:
    p, _, i = s.partition('-')
    if p in ('hero', 'sum', 'mon', 'boss'): ownt.setdefault(p, []).append(i)
    elif p == 'tile' and s != 'tile-floor': ownt.setdefault('prop', []).append(s)
art = 'window.WD_DK=' + repr(dk) + ';window.WD_OWNT=' + json.dumps(ownt) + ';\n'
CAD = os.path.join(D, 'art', 'cards')   # painted ability-card art (Doorkick Dungeon card set), used by ui12
artn = json.loads(rd(os.path.join(D, 'art', 'art-map.json')))
for k in ('item', 'el', 'cond'):
    for i in artn[k]:
        if f'{k}-{i}' in own: artn[k][i] = f'own-{k}-{i}'
art += 'window.WD_ARTN=' + json.dumps(artn) + ';\n'
ca = {f[:-5]: 'data:image/webp;base64,' + b64(os.path.join(CAD, f)) for f in sorted(os.listdir(CAD)) if f.endswith('.webp')}
ca.update({k: own['ca-' + k] for k in ca if 'ca-' + k in own})
art += 'window.WD_CA=' + repr(ca) + ';\n'
MAPD = os.path.join(D, 'art', 'map')   # campaign map parchment + location pins (Doorkick Dungeon UI set), used by ui13
DSK = os.path.join(D, 'art', 'desk')   # PC desk backdrop: painted tavern table + stone slab (Doorkick Dungeon set, shelf-owned)
desk = {f[:-5]: 'data:image/webp;base64,' + b64(os.path.join(DSK, f)) for f in sorted(os.listdir(DSK)) if f.endswith('.webp')}
desk.update({k: own[s] for k, s in (('table-tavern', 'desk-tavern'), ('table-vault-stone', 'desk-vault')) if s in own and k in desk})
art += 'window.WD_DESK=' + repr(desk) + ';\n'
mp = {f[:-5]: 'data:image/webp;base64,' + b64(os.path.join(MAPD, f)) for f in sorted(os.listdir(MAPD)) if f.endswith('.webp')}
mp.update({k: own['map-' + k] for k in mp if 'map-' + k in own})
art += 'window.WD_MAP=' + repr(mp) + ';\n'
fx = ''.join(rd(os.path.join(D, 'fx', f + '.js')) + '\n' for f in ('slash', 'impact', 'heal', 'shield', 'sfx', 'feel'))
# owner figure/prop slots: point the ids at their own picture once data + ui are loaded (tiles are read live by figTile/sprite)
OWN_PATCH = r'''
(function () { var O = window.WD_OWNT || {}, D = window.WDD; if (!D) return;
  [['HERO', 'hero'], ['SUMMON', 'sum'], ['MON', 'mon'], ['BOSS', 'boss']].forEach(function (p) { (O[p[1]] || []).forEach(function (id) { if (D[p[0]] && D[p[0]][id]) D[p[0]][id].tile = 'dk:own-' + p[1] + '-' + id; }); });
  var P = {}; (O.prop || []).forEach(function (s) { P[s] = 1; DKP['own-' + s] = 1; });
  if (P['tile-door']) { TILE.door = 'dk:own-tile-door'; TILE.doorOpen = 'dk:own-tile-door!open'; }
  if (P['tile-trap']) TILE.trap = 'dk:own-tile-trap'; if (P['tile-chest']) TILE.chest = 'dk:own-tile-chest'; if (P['tile-rubble']) TILE.rubble = 'dk:own-tile-rubble';
  ['tile-rock-1', 'tile-rock-2', 'tile-rock-3'].forEach(function (s, i) { if (P[s]) TILE.obstacles[i] = 'dk:own-' + s; });
})();
'''
SH = lambda f: os.path.join(SP, 'shell', f)
SRC = {'gx-scenario.js': SH('gx-scenario.js'), 'scn.js': os.path.join(S, 'scn.js'), 'shell.js': SH('shell.js'), 'gx-kit.js': SH('gx-kit.js'), 'gx-viewport.js': SH('gx-viewport.js'), 'gx-scenario-tutor.js': SH('gx-scenario-tutor.js'),
       'fx.js': None, 'data.js': os.path.join(S, 'data.js'), 'scen.js': os.path.join(S, 'scen.js'), **{f: os.path.join(S, f) for f in ('foes.js', 'gear.js', 'cards.js', 'craft.js', 'pub.js', 'pubrules.js', 'walls.js', 'pubevents.js', 'pubcamp.js', 'roadui.js')}, 'heroes2.js': os.path.join(S, 'heroes2.js'),
       'regions.js': os.path.join(S, 'regions.js'), 'tune.js': os.path.join(S, 'tune.js'), **{f: os.path.join(S, f) for f in ('maps-a.js', 'maps-b.js', 'maps-c.js')}, 'engine.js': os.path.join(S, 'engine.js'), 'ai.js': os.path.join(S, 'ai.js'), 'plan.js': os.path.join(S, 'plan.js'), 'camp.js': os.path.join(S, 'camp.js'), 'delve.js': os.path.join(S, 'delve.js'), 'gx-stage-end.js': SH('gx-stage-end.js'), 'town.js': os.path.join(S, 'town.js'), 'legacy.js': os.path.join(S, 'legacy.js'), 'story.js': os.path.join(S, 'story.js'), 'ui.js': os.path.join(D, 'ui.js'), **{f: os.path.join(S, f) for f in ('look.js', 'around.js', 'place.js', 'journey.js', 'well.js', 'party.js', 'cardsay.js')}, 'lessons.js': os.path.join(S, 'lessons.js'), 'gx-rules.js': SH('gx-rules.js'), 'rules.js': os.path.join(S, 'rules.js'), 'gx-boxes.js': SH('gx-boxes.js'), 'boxpage.js': os.path.join(S, 'boxpage.js')}
# painted backdrops reused from Doorkick Dungeon (owner art): title + result screens, inlined as CSS variables
pics = ':root{' + ''.join("--wd-%s:url(%s);" % (n, own.get('bg-' + n) or 'data:image/webp;base64,' + b64(os.path.join(D, 'art', 'wd-%s.webp' % n))) for n in ('title', 'title-phone', 'end-win', 'end-lose')) + '}\n'
css = '\n'.join(rd(SH(f)) for f in ('shell.css', 'gx-kit.css', 'gx-scenario-tutor.css', 'gx-stage-end.css')) + '\n' + pics + rd(os.path.join(S, 'style.css')) + '\n' + rd(os.path.join(S, 'place.css')) + '\n' + rd(os.path.join(S, 'table.css')) + '\n' + rd(SH('gx-rules.css')) + '\n' + rd(SH('gx-boxes.css')) + '\n' + rd(os.path.join(S, 'boxpage.css')) + rd(os.path.join(S, 'stages.css'))
fonts = ''.join("@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (n, w, b64(p)) for n, w, p in (
    ('Silkscreen', 700, os.path.join(D, 'art', 'silkscreen-700.woff2')), ('Silkscreen', 400, os.path.join(D, 'art', 'silkscreen-400.woff2')),
    ('Alegreya Sans', 400, SH('fonts/alegreya-sans-400.woff2')), ('Alegreya Sans', 700, SH('fonts/alegreya-sans-700.woff2'))))
h = rd(os.path.join(S, 'head.html')).replace('/*FONTS*/', fonts).replace('/*CSS*/', css)
body = rd(os.path.join(S, 'body.html'))
for f, p in SRC.items():
    tag = '<script src="%s"></script>' % f; assert tag in body, f
    src = fx if f == 'fx.js' else rd(p) if os.path.exists(p) or not f.startswith('maps-') else ''
    if f == 'data.js': src = art + src
    if f == 'ui.js': src += OWN_PATCH
    body = body.replace(tag, '<script>\n' + src.replace('</script', '<\\/script') + '\n</script>')
for _f in (os.path.join(S, 'dev.js'), os.path.join(SP, 'shell', 'gx-devreport.js')):   # dev bug notes: inert unless ?dev=1
    body = body.replace('</body>', '<script>\n' + rd(_f).replace('</script', '<\\/script') + '\n</script>\n</body>', 1)
# 3D is the normal look: three + the 3D files + the cut lines of the figures go into games/wickdeep/models/dungeon3d.js, fetched through GXL3 (shell/gx-look3d.js, inlined right before src/stage3d.js)
look = re.sub(r"^console\.warn\([^)]*\),", '!', rd(os.path.join(SP, 'node_modules', 'three', 'build', 'three.min.js')), count=1).strip() + "\n;\nwindow.WD3_CUT='data:image/png;base64," + b64(os.path.join(D, 'art', 'cuts3d.png')) + "';\n" + '\n;\n'.join(rd(os.path.join(S, f)) for f in ('props3d.js', 'crew3d.js', 'crypt3d.js'))
M3 = os.path.join(D, '..', '..', 'games', 'wickdeep', 'models'); os.makedirs(M3, exist_ok=True); open(os.path.join(M3, 'dungeon3d.js'), 'w', encoding='utf-8').write(look)
body = body.replace('</body>', '<script>\n' + rd(SH('gx-look3d.js')) + '\n' + rd(os.path.join(S, 'stage3d.js')).replace('@V@', hashlib.md5(look.encode()).hexdigest()[:8]) + '\n</script>\n</body>', 1)
body = body.replace('</body>', '<script>\n' + rd(os.path.join(S, 'stages.js')) + '\n</script>\n</body>', 1)
out = h + body
open(os.path.join(D, 'wickdeep.html'), 'w', encoding='utf-8').write(out)
open(os.path.join(D, 'x.js'), 'w', encoding='utf-8').write('\n'.join(re.findall(r'<script>(.*?)</script>', out, re.S)))
print('wickdeep.html', len(out.encode('utf-8')), 'bytes')
