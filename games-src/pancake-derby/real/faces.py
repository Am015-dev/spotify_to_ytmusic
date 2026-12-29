"""faces.py <folder of faces.js>: crops the cut out heads, softens the edge by one point, a little more light for small sizes, 176 points wide at most: real/art/face-*.webp"""
import os, sys
from PIL import Image, ImageEnhance, ImageFilter
D = os.path.dirname(os.path.abspath(__file__))
for i in range(7):
    a = Image.open('%s/%d.png' % (sys.argv[1], i)).convert('RGBA'); al = a.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1)); b = ImageEnhance.Brightness(a.convert('RGB')).enhance(.90); b = ImageEnhance.Color(b).enhance(1.35); b.putalpha(al); b = b.crop(al.point(lambda v: 255 if v > 40 else 0).getbbox()); n = max(b.size); o = Image.new('RGBA', (n, n)); o.paste(b, ((n - b.width) // 2, (n - b.height) // 2)); o.resize((176, 176), Image.LANCZOS).save('%s/art/face-%d.webp' % (D, i), quality=86, method=6); print(i, b.size)
