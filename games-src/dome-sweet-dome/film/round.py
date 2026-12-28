# round.py out.jpg ours-phone ours-laptop: the round picture, ours above the target (crumb-train), same sizes
import sys; from PIL import Image
out, *f = sys.argv[1:]; f = [Image.open(q).convert('RGB') for q in f]; a = [f[0].resize((603, 1005)), f[1].resize((1340, 753)), f[2].resize((603, 1005)), f[3].resize((1340, 753))]; o = Image.new('RGB', (1950, 2020), (20, 18, 18)); o.paste(a[0], (0, 0)); o.paste(a[1], (610, 0)); o.paste(a[2], (0, 1015)); o.paste(a[3], (610, 1015)); o.save(out, quality=86); print(o.size)
