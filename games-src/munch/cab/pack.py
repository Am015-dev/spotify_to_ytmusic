# raw pictures of trace.cpp -> pics/ (called by make.sh)
import sys, json, os
from PIL import Image
what, R, D = sys.argv[1:4]; O = D + '/pics'; os.makedirs(O, exist_ok=True)
def raw(f, w, h, mode='RGBA'): return Image.frombytes(mode, (w, h), open(R + '/' + f, 'rb').read())
if what == 'art':   # the owner's two card backs, printed on the decks that lie on the plinths
    for k, n in enumerate(['back-door', 'back-treasure']): open(f'{R}/art{k}', 'wb').write(Image.open(f'{D}/../../../games/doorkick-dungeon/media/{n}.webp').convert('RGB').resize((512, 728), 3).tobytes())
if what == 'base':
    k, w, h = sys.argv[4], int(sys.argv[5]), int(sys.argv[6])
    for s in ('shut', 'open'):
        raw(f'{k}-{s}.rgba', w, h).convert('RGB').save(f'{O}/{k}-{s}.webp', quality=84, method=6)
        p = raw(f'{k}-{s}.part', w, h); p.convert('RGB').resize((w // 2, h // 2), 1).save(f'{O}/{k}-{s}-part.webp', quality=70, method=6)
    a, b = [raw(f'{k}-{s}.part', w, h).getchannel('A').resize((w // 2, h // 2), 1) for s in ('shut', 'open')]; Image.merge('RGB', (a, b, b)).save(f'{O}/{k}-wet.webp', quality=80, method=6)   # red: water before the door is broken, green: with the splinters in it
    j = json.load(open(f'{R}/{k}-shut.json')); f = f'{O}/{k}.json'; j['kick'] = json.load(open(f)).get('kick') if os.path.exists(f) else None; json.dump(j, open(f, 'w'), separators=(',', ':'))
if what == 'kick':
    k, w, h = sys.argv[4], int(sys.argv[5]), int(sys.argv[6]); x, y, cw, ch = map(int, sys.argv[7].split(',')); W = Image.new('RGB', (cw * 4, ch * 4))
    for i in range(16): W.paste(raw(f'{k}-k{i}.rgba', cw, ch).convert('RGB'), (cw * (i % 4), ch * (i // 4)))
    W.save(f'{O}/{k}-kick.webp', quality=72, method=6); j = json.load(open(f'{O}/{k}.json')); j['kick'] = [x / w, y / h, cw / w, ch / h]; json.dump(j, open(f'{O}/{k}.json', 'w'), separators=(',', ':'))
if what == 'off':
    for n in range(13):
        for s in ('shut', 'open'):
            if os.path.exists(f'{R}/off-{s}{n}.rgba'): raw(f'off-{s}{n}.rgba', 780, 700).convert('RGB').save(f'{O}/off-{s}{n}.webp', quality=74, method=6)
        if os.path.exists(f'{R}/off-kick{n}.rgba'): W = Image.new('RGB', (294 * 4, 358 * 4)); W.paste(raw(f'off-kick{n}.rgba', 294, 358).convert('RGB'), (0, 0)); W.save(f'{O}/off-kick{n}.webp', quality=74, method=6)   # one moment of the kick, for the check only
if what == 'ledge': raw('ledge.rgba', 1536, 460).convert('RGB').save(f'{O}/ledge.webp', quality=78, method=6)
