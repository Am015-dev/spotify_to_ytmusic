"""Grey preview of the movement on foot: 8 pictures of one second, today above, ?shot=1 below, number and second on each.
python3 qa/foot-grey.py out.jpg run runturn ...   (scenes of qa/walk-strips.js)"""
import os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); out, scenes = sys.argv[1], sys.argv[2:]
def one(s):
    f = tempfile.mktemp('.png'); subprocess.run(['node', H + '/walk-strips.js', f, s, 'shot'], check=True, env={**os.environ, 'GREY': '1'}); a = Image.open(f).convert('RGB'); os.remove(f); return a
with ThreadPoolExecutor(4) as ex: pics = list(ex.map(one, scenes))
sheet = Image.new('RGB', (pics[0].width, 516 * len(scenes)), (20, 20, 24)); d = ImageDraw.Draw(sheet)
for k, (s, a) in enumerate(zip(scenes, pics)):
    for r, (row, name) in enumerate([(0, 'today'), (2, 'shot=1')]):
        y = 516 * k + 258 * r + 8; sheet.paste(a.crop((0, row * 250, a.width, row * 250 + 250)), (0, y))
        for i in range(8): d.text((i * 250 + 6, y + 4), f'{i:02d}  {i * .125:.3f} s  {s}  {name}', fill=(30, 30, 40))
sheet.save(out, quality=88)
