# python3 tools/real-passes.py DIR OUT.jpg: phone, all twelve passes on, then each switched off alone (?pass=N), same place; the number = how far the crop moved (0..255)
import sys; from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageStat
D, O = sys.argv[1:3]; F = ImageFont.load_default(16); N = ['', 'film curve, light', 'noise', 'bumps', 'rough and shiny', 'dark corners', 'soft shadow', 'thin cloth', 'mirror', 'water light', 'rim light', 'haze', 'glow']; B = (0, 230, 1206, 1610); W, H = 400, 458
P = [Image.open(f'{D}/phone-choose-pass{n}.png').convert('RGB').crop(B) for n in range(13)]; S = Image.new('RGB', (5 * (W + 4), 3 * (H + 26)), '#111'); d = ImageDraw.Draw(S)
for i, n in enumerate([0] + [k for k in range(1, 13)]):
    m = sum(ImageStat.Stat(ImageChops.difference(P[0], P[n])).mean) / 3; x, y = i % 5 * (W + 4), i // 5 * (H + 26); S.paste(P[n].resize((W, H), Image.LANCZOS), (x, y + 24)); d.text((x + 4, y + 3), 'all on' if not n else f'without {n} {N[n]} ({m:.1f})', fill='#fff', font=F)
S.save(O, quality=88)
