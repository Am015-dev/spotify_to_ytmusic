#!/usr/bin/env python3
# Sheet of qa/avenue-passes.js: python3 qa/avenue-passes.py <dir> <out.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]; T = ['0 nothing', '1 film curve and light', '2 noise in every surface', '3 bumps', '4 rough and shiny apart', '5 dark corners', '6 soft shadow', '7 light through thin things (awnings)', '8 mirror in the wet road', '9 water light: does not fit, nothing added', '10 rim light on what flies', '11 fog in layers', '12 glow of lamps']
I = [Image.open(f'{d}/step-{n}.png').convert('RGB') for n in range(13)]; w, h = [int(v * .66) for v in I[0].size]; c = 3; g = 6; b = 30; r = 5
Z = Image.new('RGB', (c * (w + g), r * (h + b + g)), (28, 28, 32)); D = ImageDraw.Draw(Z); F = ImageFont.load_default(20)
for n, i in enumerate(I): x, y = (n % c) * (w + g), (n // c) * (h + b + g); Z.paste(i.resize((w, h), Image.LANCZOS), (x, y + b)); D.text((x + 8, y + 3), T[n], fill=(255, 255, 255), font=F)
Z.save(out, quality=86)
