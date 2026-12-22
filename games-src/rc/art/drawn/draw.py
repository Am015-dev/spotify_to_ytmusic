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
def hut(x,y,s,r):
    o=f'<path d="M{x-34*s} {y}L{x-30*s} {y-34*s}L{x+30*s} {y-34*s}L{x+34*s} {y}Z" fill="#9a7146" stroke="{INK}" stroke-width="3"/>'
    for k in range(-2,3):o+=f'<path d="M{x+k*12*s} {y}V{y-33*s}" stroke="{INK}" stroke-width="1.6" opacity=".6"/>'
    o+=f'<path d="M{x-9*s} {y}v{-24*s}h{18*s}v{24*s}z" fill="#2a1d16"/><path d="M{x-48*s} {y-28*s}L{x-8*s} {y-78*s}L{x+8*s} {y-78*s}L{x+48*s} {y-28*s}Q{x} {y-40*s} {x-48*s} {y-28*s}Z" fill="#b99550" stroke="{INK}" stroke-width="3"/>'
    for k in range(-3,4):o+=f'<path d="M{x+k*2*s} {y-76*s}L{x+k*13*s} {y-34*s}" stroke="{INK}" stroke-width="1.6" opacity=".55"/>'
    return o
def flag(x,y,h):return f'<path d="M{x} {y}V{y-h}" stroke="{INK}" stroke-width="6"/><path d="M{x+2} {y-h}q24-10 44 2l-10 14 10 16q-22-10-44 0z" fill="#a92c20" stroke="{INK}" stroke-width="3"/><path d="M{x+15} {y-h+8}l12 14m0-14l-12 14" stroke="#f3e6c8" stroke-width="4"/>'
def totem(x,y,s):
    o=''
    for k,c in enumerate(('#8c4a2c','#c08a3c','#5d7f6b')):
        yy=y-(k+1)*34*s;o+=f'<rect x="{x-15*s}" y="{yy}" width="{30*s}" height="{34*s}" rx="{5*s}" fill="{c}" stroke="{INK}" stroke-width="3"/><circle cx="{x-6*s}" cy="{yy+12*s}" r="{3.6*s}" fill="#f7ecd0" stroke="{INK}" stroke-width="1.5"/><circle cx="{x+6*s}" cy="{yy+12*s}" r="{3.6*s}" fill="#f7ecd0" stroke="{INK}" stroke-width="1.5"/><path d="M{x-8*s} {yy+24*s}h{16*s}" stroke="{INK}" stroke-width="{4*s}"/>'
    return o
def wall(x0,x1,y,h,r):
    o='';x=x0
    while x<x1:
        t=h+r.uniform(-7,7);o+=f'<path d="M{x} {y}V{y-t}l8-15 8 15V{y}z" fill="{r.choice(["#8a6540","#7b5836","#99734a"])}" stroke="{INK}" stroke-width="2.6"/>';x+=16
    return o+f'<path d="M{x0} {y-h*.62}H{x}M{x0} {y-h*.25}H{x}" stroke="#5a4128" stroke-width="7"/>'
def tower(x,y,h):
    return f'<path d="M{x-24} {y}L{x-17} {y-h}H{x+17}L{x+24} {y}" fill="none" stroke="{INK}" stroke-width="12"/><path d="M{x-24} {y}L{x-17} {y-h}H{x+17}L{x+24} {y}M{x-22} {y-h*.3}L{x+19} {y-h*.7}M{x+22} {y-h*.3}L{x-19} {y-h*.7}" fill="none" stroke="#8a6540" stroke-width="6"/><path d="M{x-30} {y-h}h60v-24h-60z" fill="#99734a" stroke="{INK}" stroke-width="3"/><path d="M{x-40} {y-h-32}L{x} {y-h-68}L{x+40} {y-h-32}z" fill="#b99550" stroke="{INK}" stroke-width="3"/>'
def fort():
    r=random.Random(21);o='<rect width="512" height="444" fill="#4f7f3d"/><path d="M0 0H512V150Q380 90 256 128T0 170z" fill="#2f5a36"/>'
    for i in range(22):o+=bush(i*25+r.uniform(-8,8),40+r.uniform(-20,60),r.uniform(24,36),r)
    o+=f'<path d="M36 250Q256 150 476 250L500 390Q256 440 12 390z" fill="#c3a267" stroke="{INK}" stroke-width="3"/>'
    o+=wall(96,416,226,52,r)+tower(110,262,86)+tower(402,262,86)+hut(196,274,.95,r)+hut(318,274,.95,r)+totem(256,300,1.05)+flag(286,190,86)
    o+=wall(46,212,366,66,r)+wall(300,466,366,66,r)+f'<path d="M212 366V292M300 366V292" stroke="{INK}" stroke-width="16"/><path d="M212 366V292M300 366V292" stroke="#7b5836" stroke-width="9"/><path d="M200 296h112" stroke="{INK}" stroke-width="15"/><path d="M202 296h108" stroke="#99734a" stroke-width="8"/>'
    for i in range(20):o+=bush(i*28+r.uniform(-9,9),424+r.uniform(-10,14),r.uniform(24,34),r)
    return svg(512,444,o)
def goal5():
    r=random.Random(33);o='<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#24364f"/><stop offset="1" stop-color="#d07a48"/></linearGradient><radialGradient id="f"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb03a" stop-opacity="0"/></radialGradient></defs><rect width="512" height="512" fill="url(#s)"/><circle cx="398" cy="92" r="34" fill="#f8ebc2"/>'
    o+=f'<path d="M0 300Q130 170 270 232T512 210V512H0z" fill="#2b4a3c" stroke="{INK}" stroke-width="4"/>'
    for i in range(18):o+=bush(i*31,300+r.uniform(-22,18),r.uniform(26,40),r,('#16332a','#1f4a36','#2f6547'))
    o+=f'<path d="M0 372Q256 318 512 372V512H0z" fill="#a98652" stroke="{INK}" stroke-width="3"/>'+wall(70,440,356,74,r)+tower(92,372,130)+tower(424,372,130)+flag(258,280,96)
    o+=hut(170,410,1.25,r)+hut(350,410,1.25,r)+totem(66,448,1.3)+totem(446,448,1.3)
    o+='<circle cx="256" cy="438" r="120" fill="url(#f)"/>'+f'<path d="M218 462l76-14M218 448l76 14" stroke="{INK}" stroke-width="15" stroke-linecap="round"/><path d="M218 462l76-14M218 448l76 14" stroke="#7b5836" stroke-width="8" stroke-linecap="round"/><path d="M230 448q-14-34 14-60 2 18 12 22 2-26 20-42-2 26 10 40 8 18-8 40z" fill="#ea5a1c" stroke="{INK}" stroke-width="3"/><path d="M244 448q-6-18 10-32 2 14 12 16 6 8-2 16z" fill="#ffd34a"/>'
    for i in range(12):o+=bush(i*48,508+r.uniform(-8,8),r.uniform(26,38),r,('#16332a','#1f4a36','#2f6547'))
    return svg(512,512,o)
PICS={'hex-fort':fort,'goal-raiders':goal5,'hex-crater':crater,'hex-lava':lava,'goal-volcano':goal4}
if __name__=='__main__':
    for k,f in PICS.items():open(k+'.svg','w').write(f())
