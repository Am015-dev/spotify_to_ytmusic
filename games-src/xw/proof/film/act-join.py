# Puts the pictures of act-film.js together: python3 proof/film/act-join.py <out.mp4> <crf> <from s> <to s> <title=folder[,folder]> ...   one row per title, folders side by side (phone, laptop); needs ffmpeg and PIL
import sys, json, os, subprocess
from PIL import Image, ImageDraw, ImageFont
out, crf, a, b, rows = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), [r.split('=') for r in sys.argv[5:]]
rows = [(t, f.split(',')) for t, f in rows]; H = 670 if len(rows) == 1 else 500; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', n)
def name(folder, t):   # the moment, from the game's own line; the bar the recorder drew is painted over
    n = '';
    for s, w in json.load(open(folder + '/log.json'))['log']:
        if s <= t: n = w
    if n == 'THE DIALS TURN OVER': n = 'PAUSE BEFORE THE NEXT STEP' if t > 2 else 'DIALS ARE SET'
    return n
def pic(folder, i, h, top):
    n = min(i, max(int(x[:4]) for x in os.listdir(folder) if x.endswith('.jpg'))); im = Image.open('%s/%04d.jpg' % (folder, n)).convert('RGB')
    im = im.crop((0, 42 if im.width < 900 else 27, im.width, im.height)); return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
p = None; h = (H - 30) if len(rows) == 1 else (H - 30)
for i in range(round(a * 24), round(b * 24)):
    lines = [(t, [pic(f, i, h, 0) for f in fs], name(fs[0], i / 24)) for t, fs in rows]; W = max(sum(q.width for q in l[1]) + 8 * (len(l[1]) - 1) for l in lines); W += W % 2; im = Image.new('RGB', (W, H * len(rows))); d = ImageDraw.Draw(im)
    for k, (t, ps, n) in enumerate(lines):
        d.text((8, k * H + 5), 'PICTURE %04d  %05.2f s  %s%s' % (i, i / 24, (t + ': ') if len(rows) > 1 else '', n), font=F(18), fill='white'); x = 0
        for q in ps: im.paste(q, (x, k * H + 30)); x += q.width + 8
    if not p: p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % im.size, '-r', '24', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    p.stdin.write(im.tobytes())
p.stdin.close(); p.wait(); print(out, os.path.getsize(out) // 1024, 'KB')
