import bpy, random, math, time, sys
random.seed(4); out=sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=48; c.use_denoising=True; c.max_bounces=5
sc.render.resolution_x=402; sc.render.resolution_y=874; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
def mat(name,a,b,ro,scale,bump,metal=0,em=None,wet=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']
    if em: p.inputs['Emission Color'].default_value=(*em[:3],1); p.inputs['Emission Strength'].default_value=em[3]; return m
    g=n.new('ShaderNodeNewGeometry'); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=9; l.new(g.outputs['Position'],t.inputs['Vector'])
    s=n.new('ShaderNodeTexNoise'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,1.6,.12); l.new(g.outputs['Position'],mp.inputs['Vector']); l.new(mp.outputs[0],s.inputs['Vector']); s.inputs['Detail'].default_value=6
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color=(*a,1); r.color_ramp.elements[1].color=(*b,1)
    x=n.new('ShaderNodeMix'); x.inputs[0].default_value=.5; l.new(t.outputs[0],x.inputs[2]); l.new(s.outputs[0],x.inputs[3]); l.new(x.outputs[0],r.inputs[0])
    bv=n.new('ShaderNodeBevel'); bv.inputs[0].default_value=.03
    l.new(r.outputs[0],p.inputs['Base Color']); q=n.new('ShaderNodeMapRange'); q.inputs[1].default_value=.42;q.inputs[2].default_value=.6; q.inputs[3].default_value=.04 if wet else ro-.15; q.inputs[4].default_value=ro+.12; l.new(t.outputs[0],q.inputs[0]); l.new(q.outputs[0],p.inputs['Roughness']); p.inputs['Metallic'].default_value=metal
    f=n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=scale*9; f.inputs['Detail'].default_value=8; l.new(g.outputs['Position'],f.inputs['Vector']); u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.03; l.new(f.outputs[0],u.inputs['Height']); l.new(bv.outputs[0],u.inputs['Normal']); l.new(u.outputs[0],p.inputs['Normal']); return m
M=[mat('conc',(.05,.05,.052),(.2,.19,.175),.75,.9,.5),mat('brick',(.06,.022,.016),(.2,.075,.05),.8,1.3,.6),mat('paint',(.03,.06,.065),(.09,.15,.15),.55,.7,.3)]
steel=mat('steel',(.05,.045,.04),(.16,.12,.09),.45,2,.3,.8); road=mat('road',(.012,.012,.013),(.035,.034,.033),.5,.35,.5,wet=True); glass=mat('glass',(.01,.012,.014),(.02,.022,.025),.15,3,.02)
warm=[mat('w%d'%i,0,0,0,0,0,em=(1,.55+.1*i,.22+.12*i,2.2+i)) for i in range(3)]; neon=[mat('n%d'%i,0,0,0,0,0,em=e) for i,e in enumerate([(1,.12,.08,14),(.1,.75,1,12),(1,.5,.1,14),(.95,.95,1,10)])]
geo={}
def box(m,x,y,z,sx,sy,sz):
    v,f=geo.setdefault(m,([],[])); k=len(v); v.extend((x+a*sx/2,y+b*sy/2,z+c_*sz/2) for a in(-1,1) for b in(-1,1) for c_ in(-1,1)); f.extend(tuple(k+i for i in q) for q in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)))
box(road,0,100,-.1,40,240,.2)
for s in(-1,1):
    box(M[0],s*9.2,100,.08,3,240,.16); y=-6
    while y<190:
        w=random.uniform(9,17); h=random.uniform(16,52); d=random.uniform(0,1.6); m=random.choice(M); X=s*(11+d+4); box(m,X,y+w/2,h/2,8,w-.05,h)
        fl=int(h/3.3); nw=max(2,int(w/2.3)); face=X-s*4
        for i in range(fl):
            z=1.9+i*3.3; box(m,face-s*.12,y+w/2,z+1.55,.3,w-.1,.22)
            for j in range(nw):
                yy=y+(j+.5)*w/nw; box(M[0],face-s*.05,yy-.72,z,.2,.12,2); box(M[0],face-s*.05,yy+.72,z,.2,.12,2); box(M[0],face-s*.12,yy,z-1.02,.34,1.6,.1)
                box(random.choice(warm) if random.random()<.23 else glass,face-s*.012,yy,z,.04,1.35,1.95)
                if random.random()<.12: box(steel,face-s*.35,yy,z-1.25,.6,.9,.55)
        for _ in range(3): box(steel,face-s*.16,y+random.uniform(.5,w-.5),h/2,.13,.13,h)
        for _ in range(random.randint(1,3)):
            z=random.uniform(4,min(h,22)); L=random.uniform(1.6,4); yy=y+random.uniform(1,w-1); q=random.choice(neon); box(steel,face-s*1.1,yy,z,1.5,.28,L+.2)
            for o in(-1,1): box(q,face-s*1.1,yy-.17,z+o*L*.28,1.1,.05,L*.16)
            box(q,face-s*1.1,yy-.17,z,.14,.05,L*.8)
        y+=w
for i in range(7): y=25+i*24; z=random.uniform(13,24); box(steel,0,y,z,24,.12,.12); box(steel,0,y+.6,z+.7,24,.05,.05)
for m,(v,f) in geo.items():
    me=bpy.data.meshes.new(m.name); me.from_pydata(v,[],f); me.materials.append(m); o=bpy.data.objects.new(m.name,me); sc.collection.objects.link(o)
for i in range(8):
    for s in(-1,1):
        L=bpy.data.lights.new('l','SPOT'); L.energy=2600; L.color=(1,.72,.45); L.spot_size=2.2; L.shadow_soft_size=.25; o=bpy.data.objects.new('l',L); o.location=(s*7.2,8+i*24,8.5); sc.collection.objects.link(o)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.075,.12,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
cam=bpy.data.cameras.new('c'); cam.lens=26; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; co=bpy.data.objects.new('c',cam); co.location=(1.5,-2,9); co.rotation_euler=(math.radians(88),0,math.radians(1)); sc.collection.objects.link(co); sc.camera=co
sc.render.filepath=out; t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',round(time.time()-t,1),'s tris',sum(len(f)*2 for v,f in geo.values()))
