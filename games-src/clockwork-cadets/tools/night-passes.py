# python3 tools/night-passes.py DIR OUT.jpg: for each of the twelve passes the picture before and after, same moment, same place; the number = how far the crop moved (0..255)
import sys; from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageStat
D, O = sys.argv[1:3]; F = ImageFont.load_default(17); B = {7: (0, 0, 500, 378), 8: (0, 30, 500, 408), 11: (0, 0, 1015, 768), 12: (0, 0, 1015, 768)}; W, H = 460, 348
N = ['film curve and light', 'noise in every surface', 'bumps', 'rough and shiny apart', 'dark corners', 'soft shadow', 'light through cloth', 'mirror', 'water light: does not fit', 'rim light', 'fog', 'glow of lamps']
P = [Image.open(f'{D}/pass-{n}.jpg').convert('RGB') for n in range(13)]; S = Image.new('RGB', (2 * (2 * W + 14), 6 * (H + 30)), '#111'); d = ImageDraw.Draw(S)
for n in range(1, 13):
    I = {k: P[k].crop(B.get(n, (70, 60, 770, 590))) for k in (n - 1, n)}; x, y = (n - 1) % 2 * (2 * W + 14), (n - 1) // 2 * (H + 30); m = sum(ImageStat.Stat(ImageChops.difference(I[n - 1], I[n])).mean) / 3
    d.text((x + 6, y + 6), f'{n}  {N[n - 1]}   before | after   ({m:.1f})', fill='#fff', font=F); print(n, N[n - 1], round(m, 1))
    for k in (0, 1): S.paste(I[n - 1 + k].resize((W, H), Image.LANCZOS), (x + k * (W + 2), y + 28))
S.save(O, quality=84)
