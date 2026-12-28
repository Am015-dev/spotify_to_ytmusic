# python3 still-numbers.py a.jpg b.jpg ... : brightness 0..255 of each picture: mean, share below 40, share above 200
import sys;from PIL import Image;import numpy as np
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('L')).astype(float);print(f.split('/')[-1],'mean %.0f'%a.mean(),'below 40: %.0f %%'%(100*(a<40).mean()),'above 200: %.1f %%'%(100*(a>200).mean()),'5/50/95:',np.percentile(a,[5,50,95]).round())
