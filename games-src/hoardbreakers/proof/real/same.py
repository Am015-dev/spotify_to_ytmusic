"""python3 proof/real/same.py <a.png> <b.png>   how much of two pictures differs: mean step of 255, share of dots more than 12 steps apart, and in which boxes of a 6x6 grid"""
import sys, numpy as np
from PIL import Image
a, b = (np.asarray(Image.open(f).convert('RGB')).astype(int) for f in sys.argv[1:3]); d = np.abs(a - b).max(2); h, w = d.shape
print('mean %.2f, over 12: %.2f %%' % (d.mean(), (d > 12).mean() * 100)); print('\n'.join(' '.join('%5.1f' % ((d[h*j//6:h*(j+1)//6, w*i//6:w*(i+1)//6] > 12).mean() * 100) for i in range(6)) for j in range(6)))
