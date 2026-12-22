# draws the pictures of scenarios 4 and 5 in the inked style of the painted set (own drawings; python3 draw.py, then node render.js)
import math,random
INK='#2b2320'
def blob(cx,cy,r,n,j,rnd,sx=1,sy=1):
    p=[(cx+math.cos(2*math.pi*i/n)*r*sx*(1+rnd.uniform(-j,j)),cy+math.sin(2*math.pi*i/n)*r*sy*(1+rnd.uniform(-j,j))) for i in range(n)]
    d='M%.1f %.1f'%((p[-1][0]+p[0][0])/2,(p[-1][1]+p[0][1])/2)
    for i in range(n):
        a=p[i];b=p[(i+1)%n];d+='Q%.1f %.1f %.1f %.1f'%(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)
    return d+'Z'
def bush(cx,cy,r,rnd,c=('#1f4a2c','#2f6b37','#4c8f45')):
    o=''
    for k,(col,f,dy) in enumerate(((c[0],1,0),(c[1],.78,-.12),(c[2],.42,-.3))):
        o+=f'<path d="{blob(cx,cy+r*dy,r*f,9,.17,rnd,1.15,.85)}" fill="{col}"'+(f' stroke="{INK}" stroke-width="2.5"/>' if k==0 else '/>')
    return o
def palm(x,y,h,rnd,flip=1):
    tx=x+h*.18*flip;ty=y-h
    o=f'<path d="M{x-4} {y}Q{x} {y-h*.6} {tx-3} {ty}L{tx+4} {ty}Q{x+9} {y-h*.55} {x+7} {y}Z" fill="#8a6540" stroke="{INK}" stroke-width="2.5"/>'
    for a in (-168,-140,-108,-72,-40,-12,18,162):
        L=h*.52;ex=tx+math.cos(math.radians(a))*L;ey=ty+math.sin(math.radians(a))*L*.62+L*.28;mx=(tx+ex)/2;my=min(ty,ey)-L*.2
        o+=f'<path d="M{tx} {ty}Q{mx} {my-7} {ex} {ey}Q{mx} {my+13} {tx} {ty}Z" fill="{rnd.choice(["#3c7c3e","#2c6434","#559a49"])}" stroke="{INK}" stroke-width="2"/>'
    return o
def smoke(cx,cy,w,h,rnd):
    o=''
    P=[]
    for i in range(13):
        t=i/12;P.append((cx+math.sin(t*5+.6)*w*.24*t+w*.28*t,cy-h*t,w*(.16+.34*t)))
    for x,y,r in reversed(P):o+=f'<path d="{blob(x,y,r,10,.12,rnd)}" fill="#5b5a60" stroke="{INK}" stroke-width="2.5"/>'
    for x,y,r in reversed(P):
        o+=f'<path d="{blob(x-r*.12,y-r*.14,r*.82,10,.1,rnd)}" fill="#7f7d83"/><path d="{blob(x-r*.32,y-r*.36,r*.42,9,.12,rnd)}" fill="#a9a5a6"/>'
    for x,y,r in P[1:]:o+=f'<path d="M{x-r*.5} {y+r*.1}q{r*.3} {r*.35} {r*.75} {r*.05}" fill="none" stroke="{INK}" stroke-width="2" opacity=".55"/>'
    return o
def cone(cx,top,base,wt,wb,rnd):
    o=f'<path d="M{cx-wt} {top}Q{cx-wt*1.6} {(top+base)/2} {cx-wb} {base}L{cx+wb} {base}Q{cx+wt*1.7} {(top+base)/2} {cx+wt} {top}Q{cx} {top+18} {cx-wt} {top}Z" fill="#6d5a52" stroke="{INK}" stroke-width="4"/>'
    o+=f'<path d="M{cx+wt*.2} {top+12}Q{cx+wt*.8} {(top+base)/2} {cx+wb*.35} {base}L{cx+wb} {base}Q{cx+wt*1.7} {(top+base)/2} {cx+wt} {top}Z" fill="#4d3f3c"/>'
    for i in range(15):
        s=-1+2*i/14;x0=cx+s*wt*.9;x1=cx+s*wb*.93;q=rnd.uniform(.35,.95);y0=top+14+rnd.uniform(0,50)
        a=(y0-top)/(base-top);xs=x0+(x1-x0)*a*a;xe=x0+(x1-x0)*q*q;ye=top+(base-top)*q
        o+=f'<path d="M{xs:.0f} {y0:.0f}Q{(xs+xe)/2-s*8:.0f} {(y0+ye)/2:.0f} {xe:.0f} {ye:.0f}" fill="none" stroke="{INK}" stroke-width="{rnd.choice([2,3])}" opacity=".6"/>'
    o+=f'<ellipse cx="{cx}" cy="{top+2}" rx="{wt}" ry="{wt*.26}" fill="#f08a24" stroke="{INK}" stroke-width="4"/><ellipse cx="{cx}" cy="{top+3}" rx="{wt*.68}" ry="{wt*.14}" fill="#ffd34a"/>'
    for s,w,L in ((-.35,13,.78),(.12,18,.97),(.62,10,.6)):
        x0=cx+s*wt;H=(base-top)*L;x1=cx+s*wb*L*.9
        for c,ww in ((INK,w+7),('#d8431e',w),('#ff9a2e',w*.5)):
            o+=f'<path d="M{x0} {top+8}C{x0+s*10-8} {top+H*.35} {x1+14} {top+H*.5} {x1} {top+H}" fill="none" stroke="{c}" stroke-width="{ww}" stroke-linecap="round"/>'
    return o
def svg(w,h,body):return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'
def crater():
    r=random.Random(4);o='<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#e5a869"/><stop offset=".6" stop-color="#f6dcae"/></linearGradient></defs><rect width="512" height="444" fill="url(#s)"/>'
    o+=f'<path d="M0 262q60-26 130-8t150 2 232-10v200H0z" fill="#37725a" stroke="{INK}" stroke-width="3"/>'+smoke(262,112,170,150,r)+cone(256,104,372,44,190,r)
    for i in range(26):
        t=i/25;o+=bush(t*512+r.uniform(-12,12),366+abs(t-.5)*-70+r.uniform(-8,22)+20,r.uniform(24,38),r)
    for i in range(18):o+=bush(i*31+r.uniform(-9,9),424+r.uniform(-9,12),r.uniform(26,36),r)
    for x,y,h,f in ((58,410,104,1),(452,404,110,-1),(120,432,76,-1),(396,436,72,1)):o+=palm(x,y,h,r,f)
    return svg(512,444,o)
def lava():
    r=random.Random(9);o='<rect width="512" height="444" fill="#3a302e"/>'
    for i in range(46):
        x,y=r.uniform(-10,520),r.uniform(-10,454);R=r.uniform(20,56);o+=f'<path d="{blob(x,y,R,8,.18,r)}" fill="{r.choice(["#463a37","#52443f","#352b2a","#5c4c45"])}" stroke="#211a18" stroke-width="3"/><path d="M{x-R*.5} {y-R*.3}q{R*.4} {-R*.4} {R*.9} {-R*.05}" stroke="#7d6a60" stroke-width="2.5" fill="none"/>'
    S=['M-10 60C80 40 110 130 190 130S300 210 290 280 380 380 520 360','M250 -10C230 70 330 90 330 160S430 190 520 150','M-10 330C70 300 90 230 180 250S250 380 230 460','M190 130C160 180 200 220 180 250M330 160C300 200 320 240 290 280']
    for c,w in (('#1c1513',44),('#a92c14',34),('#ea5a1c',24),('#ffa42e',12),('#ffe27a',4)):
        for s in S:o+=f'<path d="{s}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
    for x,y in ((70,170),(420,60),(400,270),(110,390),(330,400)):
        o+=f'<path d="M{x-5} {y}L{x-3} {y-52}l7-9 3 10 2 51z" fill="#241c1a" stroke="#120d0c" stroke-width="2"/><path d="M{x} {y-34}l-20-17M{x+2} {y-26}l18-15" stroke="#241c1a" stroke-width="5" stroke-linecap="round"/>'
    return svg(512,444,o)
def goal4():
    r=random.Random(12);o='<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#d98a54"/><stop offset="1" stop-color="#fbe6b8"/></linearGradient><linearGradient id="w" x2="0" y2="1"><stop offset="0" stop-color="#7cc4bd"/><stop offset="1" stop-color="#1f7f8a"/></linearGradient></defs><rect width="512" height="512" fill="url(#s)"/>'
    o+=smoke(262,150,240,190,r)+f'<rect y="318" width="512" height="200" fill="url(#w)"/>'+cone(256,140,330,36,170,r)
    for i in range(17):o+=bush(76+i*22.5,326+r.uniform(-8,8),r.uniform(20,30),r)
    o+=palm(110,336,78,r,-1)+palm(408,338,84,r,1)
    o+=f'<path d="M40 344q60 16 210 12t222-10q-20 26-120 28T120 372 40 344z" fill="#f0dcae" stroke="{INK}" stroke-width="3"/>'
    for i in range(16):
        x,y=r.uniform(-10,470),r.uniform(385,500);o+=f'<path d="M{x} {y}q16-9 32 0t32 0" fill="none" stroke="#e6f6f0" stroke-width="3" opacity=".75"/>'
    o+=f'<path d="M168 446q92 26 184 0l-20 44q-72 18-144 0z" fill="#9a6a3c" stroke="{INK}" stroke-width="4"/><path d="M174 458q86 22 172 0M182 473q78 18 156 0" fill="none" stroke="{INK}" stroke-width="2.5"/><path d="M256 452V372" stroke="{INK}" stroke-width="7"/><path d="M262 374q58 24 60 70-34-8-60 0z" fill="#f4ead2" stroke="{INK}" stroke-width="3.5"/>'
    for x,c in ((206,'#2f6ea3'),(236,'#b8472f')):o+=f'<path d="M{x-13} 456q0-32 13-32t13 32z" fill="{c}" stroke="{INK}" stroke-width="3"/><circle cx="{x}" cy="415" r="10" fill="#d9a57a" stroke="{INK}" stroke-width="3"/>'
    return svg(512,512,o)
PICS={'hex-crater':crater,'hex-lava':lava,'goal-volcano':goal4}
if __name__=='__main__':
    for k,f in PICS.items():open(k+'.svg','w').write(f())
