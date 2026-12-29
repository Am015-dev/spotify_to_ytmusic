# python3 tools/night-scan.py DIR: packs three CC0 scans (src/scan/SOURCES.md; DIR holds their jpg files) into src/scan/tin.webp: red = dirt and rust run down, green = scratches and chips, blue = dull or shiny
import os, sys
import numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]; S = 512; g = lambda n: np.asarray(Image.open(os.path.join(D, n)).convert('L').resize((S, S), Image.LANCZOS), float) / 255
norm = lambda a, lo, hi: np.clip((a - np.percentile(a, lo)) / (np.percentile(a, hi) - np.percentile(a, lo)), 0, 1)
high = lambda n, r: np.asarray(Image.open(os.path.join(D, n)).convert('L').resize((S, S), Image.LANCZOS), float) / 255 - np.asarray(Image.open(os.path.join(D, n)).convert('L').resize((S, S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(r)), float) / 255
dirt = 1 - norm(g('rusty_painted_metal-diff.jpg'), 1, 55)
chip = np.maximum(np.clip(high('blue_metal_plate-rough.jpg', 6) / .22, 0, 1), np.clip(np.roll(high('green_metal_rust-rough.jpg', 6), 170, 1) / .16, 0, 1))
dull = norm(g('blue_metal_plate-rough.jpg'), 2, 97) * .6 + norm(g('green_metal_rust-rough.jpg'), 2, 98) * .4
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'scan', 'tin.webp'); Image.fromarray((np.dstack([dirt, chip, dull]) * 255).astype('uint8')).save(o, quality=70, method=6); print(os.path.getsize(o), 'bytes')
