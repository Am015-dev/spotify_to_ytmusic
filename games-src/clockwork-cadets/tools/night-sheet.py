# python3 tools/night-sheet.py DIR OUT.jpg: laptop pictures in two columns, phone pictures in a row below, a name on each
import sys, os; from PIL import Image, ImageDraw, ImageFont
D, O = sys.argv[1:3]; M = ['choose', 'plan', 'move', 'hit', 'danger', 'win']; F = ImageFont.load_default(18); W = 1366; S = Image.new('RGB', (2 * 900 + 10, 3 * (506 + 8) + 510), '#000'); d = ImageDraw.Draw(S)
def put(f, x, y, w, t):
    if not os.path.exists(f): return
    i = Image.open(f).convert('RGB'); i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS); S.paste(i, (x, y)); d.rectangle((x, y + i.height - 24, x + 90, y + i.height), fill='#000'); d.text((x + 6, y + i.height - 23), t, fill='#fff', font=F)
for n, m in enumerate(M): put(f'{D}/laptop-{m}.jpg', n % 2 * 910, n // 2 * 514, 900, m); put(f'{D}/phone-{m}.jpg', n * 302, 3 * 514, 298, m)
S.save(O, quality=86)
