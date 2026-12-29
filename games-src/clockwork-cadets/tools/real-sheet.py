# python3 tools/real-sheet.py OUT.jpg BEFORE_DIR AFTER_DIR [moment]: ours before | after, phone above, laptop below (the examples' pictures are never written into the repository)
import sys; from PIL import Image, ImageDraw, ImageFont
O, A, B = sys.argv[1:4]; m = sys.argv[4] if len(sys.argv) > 4 else 'choose'; F = ImageFont.load_default(22); S = Image.new('RGB', (2 * 1000 + 10, 1240 + 10 + 562), '#111'); d = ImageDraw.Draw(S)
for i, D in enumerate((A, B)):
    p = Image.open(f'{D}/phone-{m}.png').convert('RGB'); S.paste(p.resize((570, 1240), Image.LANCZOS), (i * 1010 + 215, 0)); S.paste(Image.open(f'{D}/laptop-{m}.png').convert('RGB').resize((1000, 562), Image.LANCZOS), (i * 1010, 1250)); d.text((i * 1010 + 10, 10), ('before', 'after')[i], fill='#fff', font=F)
S.save(O, quality=86)
