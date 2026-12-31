# Cuts the four heroes out of their portraits (owner's pictures) -> heroes.webp, one mask each: needs opencv-python-headless and Pillow; python3 cab/heroes.py from games-src/munch
import cv2,numpy as np
from PIL import Image
M='../../games/doorkick-dungeon/media/camp-%s.webp';W=Image.new('L',(1024,256))
for i,n in enumerate(['pip','grub','morwen','tansy']):
    im=np.array(Image.open(M%n).convert('RGB'));m=np.full((256,256),cv2.GC_PR_BGD,np.uint8)
    cv2.ellipse(m,(128,110),(70,85),0,0,360,int(cv2.GC_PR_FGD),-1);cv2.ellipse(m,(128,250),(105,75),0,0,360,int(cv2.GC_PR_FGD),-1);cv2.ellipse(m,(128,120),(38,50),0,0,360,int(cv2.GC_FGD),-1);cv2.ellipse(m,(128,250),(65,55),0,0,360,int(cv2.GC_FGD),-1);m[:10]=cv2.GC_BGD;m[:120,:14]=cv2.GC_BGD;m[:120,-14:]=cv2.GC_BGD
    cv2.grabCut(im[:,:,::-1].copy(),m,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK)
    f=((m==1)|(m==3)).astype(np.uint8)*255;f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((5,5)));f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(19,19)))
    k,l,s,_=cv2.connectedComponentsWithStats(f);f=(l==1+np.argmax(s[1:,4])).astype(np.uint8)*255;h=cv2.bitwise_not(f);k,l,s,_=cv2.connectedComponentsWithStats(h)
    for q in range(1,k):
        if s[q,4]<900:f[l==q]=255
    f=Image.fromarray(cv2.GaussianBlur(f,(7,7),0));W.paste(f,(256*i,0))
W.save('cab/heroes.webp',quality=80)
