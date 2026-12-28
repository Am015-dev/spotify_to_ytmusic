#!/usr/bin/env python3
"""Lets an AI "watch" a film (owner's idea, 28 Dec): the words with their times, and one picture of every scene, tiled, the time printed on each.
usage: python3 watch-video.py film.mp4 [out-folder] [--model small|medium|base] [--cut 0.3] [--gap 4] [--lang en]
Gives words.txt (what is said, when) and sheet-1.jpg, sheet-2.jpg ... (8 pictures each, big enough to read the text on the screen). Then: read words.txt, look at the sheets, write down what is NEW.
Needs ffmpeg and: pip install faster-whisper pillow. The film file must be there already: this tool downloads nothing except the speech model (once)."""
import argparse, pathlib, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
a = argparse.ArgumentParser(); a.add_argument('film'); a.add_argument('out', nargs='?'); a.add_argument('--model', default='small'); a.add_argument('--cut', type=float, default=.3); a.add_argument('--gap', type=float, default=4); a.add_argument('--lang'); a = a.parse_args()
film = pathlib.Path(a.film); out = pathlib.Path(a.out or film.with_suffix('').name + '-seen'); out.mkdir(parents=True, exist_ok=True); tmp = pathlib.Path(tempfile.mkdtemp())
run = lambda *c: subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *map(str, c)], capture_output=True, text=True)
probe = lambda *c: subprocess.run(['ffprobe', '-v', 'error', *c, str(film)], capture_output=True, text=True).stdout.strip()
long = float(probe('-show_entries', 'format=duration', '-of', 'csv=p=0')); clock = lambda t: f'{int(t // 60)}:{t % 60:04.1f}'
# 1. the words
words = []
if probe('-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0'):
    run('-i', film, '-vn', '-ac', 1, '-ar', 16000, tmp / 'a.wav')
    import numpy as np, wave; from faster_whisper import WhisperModel
    with wave.open(str(tmp / 'a.wav')) as v: sound = np.frombuffer(v.readframes(v.getnframes()), np.int16).astype(np.float32) / 32768
    seg, info = WhisperModel(a.model if '/' in a.model else 'Systran/faster-whisper-' + a.model, device='auto', compute_type='int8').transcribe(sound, language=a.lang, vad_filter=True, word_timestamps=True)
    words = [(s.start, s.end, s.text.strip()) for s in seg]; head = f'language {info.language} ({info.language_probability:.0%})'
else: head = 'no sound in this film'
# 2. the cuts: a scene change, and never longer than --gap without a picture
log = run('-i', film, '-vf', f"select='gt(scene,{a.cut})',showinfo", '-an', '-f', 'null', '-').stderr
cuts = [0.] + [float(x) for x in re.findall(r'pts_time:([\d.]+)', log)]; T = []
for c, n in zip(cuts, cuts[1:] + [long]):
    if n - c < .25: continue
    first = min(c + .3, (c + n) / 2); T.append(first)   # a moment after the cut: no half-faded picture
    while n - T[-1] > a.gap * 1.25: T.append(T[-1] + a.gap)
# 3. the sheets
W, H = map(int, probe('-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0').split(',')[:2]); tall = H > W; w = 480 if tall else 800; cols, rows = (4, 2) if tall else (2, 4); h = round(w * H / W)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
except OSError: font = ImageFont.load_default(30)
P = []
for i, t in enumerate(T):
    f = tmp / f'{i}.png'; run('-ss', f'{t:.3f}', '-i', film, '-frames:v', 1, '-vf', f'scale={w}:{h}', f)
    if not f.exists(): continue
    p = Image.open(f).convert('RGB'); d = ImageDraw.Draw(p); s = clock(t); b = d.textbbox((10, 8), s, font=font); d.rectangle((b[0] - 8, b[1] - 6, b[2] + 8, b[3] + 6), fill='black'); d.text((10, 8), s, fill='#ffe04a', font=font); P.append((t, p))
n = cols * rows; sheets = []
for k in range(0, len(P), n):
    part = P[k:k + n]; r = -(-len(part) // cols); o = Image.new('RGB', (cols * (w + 6), r * (h + 6)), '#222')
    for i, (t, p) in enumerate(part): o.paste(p, (i % cols * (w + 6), i // cols * (h + 6)))
    f = out / f'sheet-{k // n + 1}.jpg'; o.save(f, quality=88); sheets.append(f'{f.name}: {clock(part[0][0])} to {clock(part[-1][0])}')
(out / 'words.txt').write_text(f'{film.name}, {clock(long)} long, {W}x{H}, {len(cuts) - 1} cuts, {head}\n' + '\n'.join(sheets) + '\n\n' + '\n'.join(f'[{clock(s)} - {clock(e)}] {t}' for s, e, t in words) + '\n', 'utf8')
print(f'{out}: {len(words)} lines of speech, {len(P)} pictures on {len(sheets)} sheets')
