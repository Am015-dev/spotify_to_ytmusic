# puts the pictures of one run together: python3 sheet.py <folder with w-*.png (laptop) and p-*.png (phone)>
import sys, glob, os
from PIL import Image
d = sys.argv[1]; w = sorted(glob.glob(d + '/w-*.png')); p = sorted(glob.glob(d + '/p-*.png'))
A, B = (1024, 573), (300, 540); rows = (len(w) + 2) // 3; pr = (len(p) + 9) // 10
s = Image.new('RGB', (3 * (A[0] + 8), rows * (A[1] + 8) + pr * (B[1] + 8)), '#1b1410')
for i, f in enumerate(w): s.paste(Image.open(f).convert('RGB').resize(A, Image.LANCZOS), (i % 3 * (A[0] + 8), i // 3 * (A[1] + 8)))
for i, f in enumerate(p): s.paste(Image.open(f).convert('RGB').resize(B, Image.LANCZOS), (i % 10 * (B[0] + 9), rows * (A[1] + 8) + i // 10 * (B[1] + 8)))
s.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sheet.jpg'), quality=84)
