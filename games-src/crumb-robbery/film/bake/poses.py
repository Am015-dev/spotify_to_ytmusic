"""Every picture of a figure the 26 second story needs: name -> who, where, pose. m = the side of wagon 2 with the door (1 phone, -1 laptop)."""
from scene import place, PLAN, ROOF
def cards():   # the six deeds, for every robber; the guard has two
    D = dict(stand=dict(face=.3), climb=dict(face=2.75, al=2.5, ar=1.9, ll=.9, lr=-.1, tail=.3, el=.3, er=.6), run=dict(face=.95, ll=.95, lr=-.85, fl=-1.0, fr=1.1, el=.9, er=.9, rx=.16, y=.10), bonk=dict(face=.1, pillow=1.05, ar=2.5, er=.1, al=.7, wide=1.25, rz=.07, ll=.3), grab=dict(face=-.15, bag=1.0, al=2.2, el=.3, ar=.9, wide=1.25, ll=.35), stars=dict(face=.2, sit=1, stars=1, al=.5, ar=.6, wide=.62, tilt=.16, nod=.05))
    return D
def story(P, m):
    at = lambda c, u, s: place(P, c, u, s); tall = m > 0; O = {}
    def a(name, who, p, front=0, air=0, **q): O[name] = dict(who=who, p=p, front=front, air=air, q=q)
    h0, d0, s0 = at(2, 0, m * .98), at(2, 0, .10 * m), at(2, 0, -m * .74); C = P['C']; lad = (C[2][0] + 1.33, C[2][1] + 1.05, C[2][2] + 1.28)
    r0, r1, r2 = at(2, 1, 0), at(2, 1, m * .98), at(2, 1, -m * .76)
    a('h_stand', 'hattie', h0, face=-m * .35); a('h_hop', 'hattie', (lad[0] - .5, lad[1] - .3, lad[2]), 1, 1, face=.7, al=1.1, ar=1.1, ll=.6, lr=-.5, wide=1.15)
    a('h_climb1', 'hattie', lad, 1, 1, face=2.85, al=2.6, ar=1.8, ll=1.0, lr=-.05, el=.2, er=.7, tail=.25, rz=.05); a('h_climb2', 'hattie', lad, 1, 1, face=3.05, al=1.8, ar=2.6, ll=-.05, lr=1.0, el=.7, er=.2, tail=-.15, rz=-.05)
    a('h_roof', 'hattie', r0, 1, face=.2); a('h_ha1', 'hattie', r0, 1, face=m * .35, nod=.38, fr=1.2, ar=.6, er=.1, al=.9, el=1.6, rz=-.05, wide=.8); a('h_ha2', 'hattie', r0, 1, face=m * .35, nod=.18, fr=1.45, ar=.5, er=.0, al=1.1, el=1.7, rz=.06, wide=.7, hat=.03); a('h_eek', 'hattie', r0, 1, face=m * .15, al=1.7, ar=1.7, wide=1.45, nod=-.08, hat=.06, rz=.07)
    a('d_stand', 'dumpling', d0, face=m * .35); a('d_wind', 'dumpling', d0, face=m * .5, pillow=1.05, ar=2.3 if m > 0 else 1.9, al=.6, rz=m * .10, wide=.75, ll=.35, sy=.95); a('d_hit', 'dumpling', d0, face=m * 1.0, pillow=1.05, fr=1.5, ar=.45, er=0, rz=-m * .16, sy=1.05, wide=1.2, ll=-.4, lr=.4)
    for i in range(4): a('d_spin%d' % i, 'dumpling', d0, face=m * (1.3 + i * 1.571), pillow=1.05, ar=1.45, al=1.4, er=0, wide=1.35, rz=.12 * (-1) ** i, ll=.3 * (-1) ** i, tail=.3)
    a('d_sit', 'dumpling', d0, face=m * .2, sit=1, pillow=1.05, ar=1.2, al=.9, wide=.8, tilt=.14, head=.3); a('d_sit2', 'dumpling', d0, face=m * .2, sit=1, pillow=1.05, ar=1.2, al=.9, wide=1.0, tilt=-.1, head=-.35)
    a('d_eek', 'dumpling', d0, face=m * .6, al=1.0, ar=1.0, el=1.2, er=1.2, wide=1.5, sy=1.05); a('d_jump', 'dumpling', (r1[0] - m * .1, r1[1] - .15, r1[2] + 1.1), 1, 1, face=m * .25, al=2.5, ar=2.5, ll=.7, lr=-.6, wide=1.45, sy=1.08, tail=.35); a('d_roof', 'dumpling', r1, 1, face=m * .15, nod=.22, wide=1.1); a('d_wob', 'dumpling', r1, 1, face=m * .15, al=1.5, ar=1.5, rz=-m * .13, wide=1.4, lr=.4)
    a('s_stand', 'sackville', s0, face=m * .5); a('s_duck', 'sackville', s0, face=-m * .1, sy=.8, nod=.35, fl=.9, fr=.9, al=.3); a('s_got1', 'sackville', s0, face=-m * .15, bag=1., al=2.35, el=.25, ar=.9, wide=1.25, ll=.5); a('s_got2', 'sackville', s0, face=m * .15, bag=1., al=2.55, el=.1, ar=1.2, wide=1.25, lr=.5, rz=.06)
    a('s_hit', 'sackville', s0, 0, 1, face=-m * .3, al=1.7, ar=1.8, rz=-m * .25, ll=.9, lr=.6, wide=1.5, hat=.10); a('s_stars1', 'sackville', s0, face=-m * .1, sit=1, stars=1, al=.5, ar=.6, wide=.6, tilt=.18, tail=.1); a('s_stars2', 'sackville', s0, face=-m * .1, sit=1, stars=1, al=.6, ar=.5, wide=.7, tilt=-.15, tail=.5)
    a('s_eek', 'sackville', s0, face=m * .6, al=1.0, ar=1.0, el=1.2, er=1.2, wide=1.5, sy=1.06); a('s_jump', 'sackville', (r2[0] + m * .1, r2[1] - .15, r2[2] + 1.1), 1, 1, face=-m * .25, al=2.5, ar=2.4, ll=-.6, lr=.7, wide=1.45, sy=1.08, tail=.35); a('s_roof', 'sackville', r2, 1, face=-m * .1, nod=.22, wide=1.1); a('s_wob', 'sackville', r2, 1, face=-m * .1, al=1.5, ar=1.4, rz=m * .14, wide=1.4, ll=.4)
    t0 = at(3, 0, m * .1); a('t_stand', 'toots', t0, face=m * .35); a('t_in', 'toots', t0, face=m * 1.15, fl=1.35, fr=1.35, el=.9, er=.9, sy=1.08, wide=1.2, nod=-.14, own=1.1); a('t_blow', 'toots', t0, face=m * 1.15, fl=1.5, fr=1.5, el=.7, er=.7, sy=.92, wide=.15, nod=.05, own=1.28, ll=.3, lr=-.3); a('t_eek', 'toots', t0, face=m * .8, wide=1.45, al=.8, ar=.8, el=1., er=1.)
    l0 = at(4, 0, .1); a('l_stand', 'lank', l0, face=.3, wide=.8); a('l_eek', 'lank', l0, face=.35, wide=1.4, tilt=-.15, al=.4)
    p0 = at(0, 0, .75); a('p_stand', 'pip', p0, face=.35); a('p_toot', 'pip', p0, face=.75, al=.25, ar=.35, fl=2.1, fr=2.1, el=1.3, er=1.3, nod=-.2, wide=.4, sy=1.05)
    c0 = at(1, 0, 0); cs = at(2, 0, m * .62); a('c_sleep', 'cat', c0, face=.2, sit=1, nod=.38, wide=0, tilt=.12, sy=.94); a('c_wake', 'cat', c0, face=.3, wide=1.3, sy=1.06, al=.3, ar=.3, tail=.2); a('c_run1', 'cat', c0, 0, 1, face=1.05, ll=.9, lr=-.8, fl=-.9, fr=1.1, el=.8, er=.8, rx=.12, wide=.8, tail=.2); a('c_run2', 'cat', c0, 0, 1, face=1.05, ll=-.8, lr=.9, fl=1.1, fr=-.9, el=.8, er=.8, rx=.12, wide=.8, tail=-.05)
    a('c_boo', 'cat', cs, face=-m * .6, al=1.6, ar=1.6, el=.5, er=.5, wide=1.3, sy=1.05, lr=.4); a('c_up', 'cat', cs, face=-m * .15, nod=-.32, wide=1.0, al=1.0, ar=1.0, el=1.9, er=1.9)
    a('c_eat1', 'cat', cs, face=-m * .2, sit=1, wide=.55, bag=.9, fl=1.1, al=.25, el=.6, fr=1.9, er=1.2, nod=.12); a('c_eat2', 'cat', cs, face=-m * .2, sit=1, wide=.35, bag=.9, fl=1.1, al=.25, el=.6, fr=2.2, er=1.6, nod=-.02, tail=.25)
    return O
SPOT = dict(bag=lambda P, m: place(P, 2, 0, -m * .34))
