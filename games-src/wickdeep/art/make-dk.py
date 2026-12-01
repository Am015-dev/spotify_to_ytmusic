# Copies the Doorkick Dungeon painted portraits Wickdeep uses into art/dk/ at 128 px (webp). Run once; build.py inlines art/dk/*.webp.
import os, sys
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'games', 'doorkick-dungeon'))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dk')
CARDS = 'warrior elf thief cleric hellmouse poser hatmuncher pyramid dread cloak toads rattle troll mites hound hexbig gnawers heist amazon wizard stubby leech slugs horde furious pharaoh primordial tentacles pile buzzsaw boulder boulderitem wall'.split()
os.makedirs(OUT, exist_ok=True)
for n in CARDS:
    Image.open(os.path.join(R, 'cards', n + '.webp')).convert('RGB').resize((128, 128), Image.LANCZOS).save(os.path.join(OUT, n + '.webp'), quality=80, method=6)
Image.open(os.path.join(R, 'models', 'door.webp')).convert('RGBA').resize((128, 128), Image.LANCZOS).save(os.path.join(OUT, 'door.webp'), quality=80, method=6)
# hex floor: plain plank crop of the tavern table, mirrored 2x2 so it tiles, darkened so tokens read
from PIL import ImageEnhance, ImageOps
t = Image.open(os.path.join(R, 'media', 'table-tavern-phone.webp')).convert('RGB').crop((250, 500, 506, 756)).resize((64, 64), Image.LANCZOS)
q = Image.new('RGB', (128, 128)); q.paste(t, (0, 0)); q.paste(ImageOps.mirror(t), (64, 0)); q.paste(ImageOps.flip(t), (0, 64)); q.paste(ImageOps.flip(ImageOps.mirror(t)), (64, 64))
ImageEnhance.Brightness(q).enhance(0.3).save(os.path.join(OUT, 'floor.webp'), quality=80, method=6)
print(len(os.listdir(OUT)), 'files', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB')
