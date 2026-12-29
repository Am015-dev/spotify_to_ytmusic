# The far landscape and the smoke as pictures. python3 strips.py <raw folder> <out>
import sys, os
from PIL import Image
s, o = sys.argv[1:3]; os.makedirs(o, exist_ok=True)
for i, n in ((0, 'far'), (1, 'near')): Image.frombytes('RGBA', (4800, 1200), open(f'{s}/b{i}.rgba', 'rb').read()).convert('RGBA' if i else 'RGB').resize((2400, 600), Image.LANCZOS).save(f'{o}/{n}.webp', quality=82, method=5)
p = Image.new('RGBA', (800, 200)); [p.paste(Image.frombytes('RGBA', (200, 200), open(f'{s}/bpuff{k}.rgba', 'rb').read()), (200 * k, 0)) for k in range(4)]; p.save(f'{o}/smoke.webp', quality=80)
