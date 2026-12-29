# python3 tools/real-strip.py DIR NAME OUT.jpg: eight pictures of one move in two rows, the yard only
import sys; from PIL import Image
D, N, O = sys.argv[1:4]; P = [Image.open(f'{D}/strip-{N}-{i}.png').convert('RGB').crop((0, 230, 1206, 1720)) for i in range(8)]; W = 480; H = round(W * 1490 / 1206); S = Image.new('RGB', (4 * W + 12, 2 * H + 4))
for i, p in enumerate(P): S.paste(p.resize((W, H), Image.LANCZOS), (i % 4 * (W + 4), i // 4 * (H + 4)))
S.save(O, quality=87)
