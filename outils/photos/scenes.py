# Images d'OpenBook, calculées avec Blender Cycles. 1 unité = 10 cm. Voir README.md.
import bpy, sys, math, random, os
from mathutils import Vector, Matrix, Euler
ICI=os.path.dirname(os.path.abspath(__file__)); TEX=ICI+'/tex/'
nom,mode,larg,ech,sortie=sys.argv[-5:]; larg=int(larg); ech=int(ech); NUIT=nom in('baie','cables','cadenas','poste')
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection; rnd=random.Random(4)
rad=math.radians

def lien(o,p=None):
    C.objects.link(o)
    if p: o.parent=p
    return o
def mat(n,col,met=0,rug=.5,bump=0,ech_b=60,var=.08,brosse=None,emi=None,force=0,vernis=0,spec=.5,trans=0,usure=0):
    m=bpy.data.materials.get(n)
    if m: return m
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=met; b.inputs['Roughness'].default_value=rug
    b.inputs['Coat Weight'].default_value=vernis; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Transmission Weight'].default_value=trans
    if emi: b.inputs['Emission Color'].default_value=(*emi,1); b.inputs['Emission Strength'].default_value=force
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'],mp.inputs['Vector'])
    if var: # traces et usure : la rugosité varie doucement
        t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=3.5; t.inputs['Detail'].default_value=9; t.inputs['Roughness'].default_value=.68; L.new(mp.outputs[0],t.inputs['Vector'])
        r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.3; r.inputs['From Max'].default_value=.72; r.inputs['To Min'].default_value=max(.02,rug-var); r.inputs['To Max'].default_value=min(1,rug+var*1.5); L.new(t.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Roughness'])
    if usure:
        def bruit(e,d,sc=(1,1,1),rot=0):
            q=N.new('ShaderNodeMapping'); q.inputs['Scale'].default_value=sc; q.inputs['Rotation'].default_value=(0,rot,rot); L.new(tc.outputs['Object'],q.inputs['Vector']); t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=e; t.inputs['Detail'].default_value=d; t.inputs['Roughness'].default_value=.7; L.new(q.outputs[0],t.inputs['Vector']); return t.outputs[0]
        def seuil(x,a,c):
            m3=N.new('ShaderNodeMapRange'); m3.inputs['From Min'].default_value=a; m3.inputs['From Max'].default_value=c; L.new(x,m3.inputs[0]); return m3.outputs[0]
        taches=seuil(bruit(4.2,10),.42,.72); ray=[seuil(bruit(9,2,(1,1,26),a),.70,.74) for a in(.5,1.35)]
        def op(o,x,y,k=None):
            q=N.new('ShaderNodeMath'); q.operation=o; q.use_clamp=True; L.new(x,q.inputs[0]); 
            if k is None: L.new(y,q.inputs[1])
            else: q.inputs[1].default_value=k
            return q.outputs[0]
        mi=N.new('ShaderNodeMix'); mi.data_type='RGBA'; mi.inputs['A'].default_value=(*col,1); mi.inputs['B'].default_value=(col[0]*.42,col[1]*.37,col[2]*.31,1); L.new(op('MULTIPLY',taches,None,usure),mi.inputs['Factor'])
        m4=N.new('ShaderNodeMix'); m4.data_type='RGBA'; L.new(mi.outputs['Result'],m4.inputs['A']); m4.inputs['B'].default_value=(min(1,col[0]*1.7+.1),min(1,col[1]*1.7+.1),min(1,col[2]*1.7+.1),1); L.new(op('MULTIPLY',op('MAXIMUM',ray[0],ray[1]),None,.55*usure),m4.inputs['Factor']); L.new(m4.outputs['Result'],b.inputs['Base Color'])
    if bump or brosse:
        t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=ech_b; t.inputs['Detail'].default_value=4
        m2=N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'],m2.inputs['Vector']); L.new(m2.outputs[0],t.inputs['Vector'])
        if brosse: m2.inputs['Scale'].default_value=brosse
        bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump or .12; bu.inputs['Distance'].default_value=.004; L.new(t.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal'])
    return m
def veines(n,a,b_,rug,ec=1):
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.16*ec,1.5*ec,1*ec); L.new(tc.outputs['Object'],mp.inputs['Vector'])
    t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1.6; t.inputs['Detail'].default_value=12; t.inputs['Roughness'].default_value=.62; t.inputs['Distortion'].default_value=.9; L.new(mp.outputs[0],t.inputs['Vector'])
    m2=N.new('ShaderNodeMapping'); m2.inputs['Scale'].default_value=(1.2*ec,42*ec,1); L.new(tc.outputs['Object'],m2.inputs['Vector']); f=N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=2.2; f.inputs['Detail'].default_value=6; L.new(m2.outputs[0],f.inputs['Vector'])
    mx=N.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=.45; L.new(f.outputs[0],mx.inputs[0]); L.new(t.outputs[0],mx.inputs[2])
    c=N.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position=.52; c.color_ramp.elements[1].position=.92; c.color_ramp.elements[0].color=(*a,1); c.color_ramp.elements[1].color=(*b_,1); L.new(mx.outputs[0],c.inputs[0]); L.new(c.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rug; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.22; bu.inputs['Distance'].default_value=.006; L.new(f.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal']); return m
def image(n,f,rug=.5,emi=0,uv=True,met=None,relief=None,ech=1,vernis=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rug; b.inputs['Coat Weight'].default_value=vernis; b.inputs['Coat Roughness'].default_value=.12
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(ech,ech,1); L.new(tc.outputs['UV'],mp.inputs['Vector'])
    def im(g,nc=False):
        t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(TEX+g); 
        if nc: t.image.colorspace_settings.name='Non-Color'
        L.new(mp.outputs[0],t.inputs['Vector']); return t
    t=im(f)
    if emi: b.inputs['Base Color'].default_value=(.01,.01,.01,1); L.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emi
    else: L.new(t.outputs[0],b.inputs['Base Color'])
    if met: L.new(im(met,True).outputs[0],b.inputs['Metallic'])
    if relief: bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=.004; L.new(im(relief,True).outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal'])
    return m
cache={}
def fige(me,typ,**reglages): # applique le modificateur une fois : les copies partagent le maillage, sinon Cycles le duplique
    o=lien(bpy.data.objects.new('tmp',me)); m=o.modifiers.new('m',typ)
    for a,v in reglages.items(): setattr(m,a,v)
    dg=bpy.context.evaluated_depsgraph_get(); n=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return n
def boite(t,p,m,bis=.02,parent=None,rot=None,seg=3):
    k=(tuple(round(x,4) for x in t),bis,m.name,seg)
    if k not in cache:
        import bmesh; me=bpy.data.meshes.new('b'); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co=Vector((v.co.x*t[0],v.co.y*t[1],v.co.z*t[2]))
        if bis: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bis,min(t)*.49),segments=seg,profile=.5,affect='EDGES')
        for f in bm.faces: f.smooth=True
        bm.to_mesh(me); bm.free(); me.materials.append(m); cache[k]=fige(me,'WEIGHTED_NORMAL',keep_sharp=True) if bis else me
    o=bpy.data.objects.new('b',cache[k]); o.location=p
    if rot: o.rotation_euler=rot
    return lien(o,parent)
def cyl(r,h,p,m,parent=None,rot=None,bis=.01,n=48,r2=None):
    k=('c',round(r,4),round(h,4),m.name,bis,n,r2)
    if k not in cache:
        import bmesh; me=bpy.data.meshes.new('c'); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r2 or r,depth=h)
        if bis: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)],offset=bis,segments=3,affect='EDGES')
        for f in bm.faces: f.smooth=len(f.verts)<=4
        bm.to_mesh(me); bm.free(); me.materials.append(m); cache[k]=me
    o=bpy.data.objects.new('c',cache[k]); o.location=p
    if rot: o.rotation_euler=rot
    return lien(o,parent)
def tube(pts,r,m,parent=None,cyc=False,poly=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.resolution_u=24; c.use_fill_caps=True
    if poly: s=c.splines.new('POLY'); s.points.add(len(pts)-1); [setattr(s.points[i],'co',(*p,1)) for i,p in enumerate(pts)]
    else:
        s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
        for i,p in enumerate(pts): b=s.bezier_points[i]; b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    s.use_cyclic_u=cyc; c.materials.append(m); return lien(bpy.data.objects.new('t',c),parent)
def texte(t,p,taille,m,rot=(0,0,0),parent=None,prof=.004,al='CENTER'):
    c=bpy.data.curves.new('x','FONT'); c.body=t; c.size=taille; c.extrude=prof; c.align_x=al; c.align_y='CENTER'; c.materials.append(m); o=bpy.data.objects.new('x',c); o.location=p; o.rotation_euler=rot; return lien(o,parent)
def lampe(p,cible,t,w,col=(1,1,1),t2=None):
    l=bpy.data.lights.new('l','AREA'); l.energy=w; l.size=t; l.color=col
    if t2: l.shape='RECTANGLE'; l.size_y=t2
    o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(Vector(cible)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return lien(o)
def monde(col,f):
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=f
def camera(p,cible,mm,f,net=None,ratio=1.6,roulis=0):
    c=bpy.data.cameras.new('c'); c.lens=mm; c.dof.use_dof=True; c.dof.aperture_fstop=f/10; c.dof.aperture_blades=8; c.dof.focus_distance=(Vector(net or cible)-Vector(p)).length
    o=bpy.data.objects.new('c',c); o.location=p; q=(Vector(cible)-Vector(p)).to_track_quat('-Z','Y'); o.rotation_euler=(q.to_matrix()@Matrix.Rotation(rad(roulis),3,'Z')).to_euler(); lien(o); S.camera=o; S.render.resolution_x=larg; S.render.resolution_y=round(larg/ratio)
def vide(p=(0,0,0),rot=None,parent=None):
    o=bpy.data.objects.new('v',None); o.location=p
    if rot:o.rotation_euler=rot
    return lien(o,parent)
def grille(l,h,p,m,parent,pas=.062,r=.022): # tôle perforée : vrais trous hexagonaux
    k=('g',l,h,m.name)
    if k not in cache:
        V=[];F=[];n=6;dy=pas*.866;ny=int(h/dy);nx=int(l/pas)
        for j in range(ny):
            for i in range(nx-(j%2)):
                cx=-l/2+(l-nx*pas)/2+pas/2+i*pas+(j%2)*pas/2; cz=-h/2+(h-ny*dy)/2+dy/2+j*dy; b=len(V); R=pas/math.sqrt(3)
                for q in range(n): a=math.pi/6+q*math.pi/3; V.append((cx+R*math.cos(a),0,cz+R*math.sin(a)))
                for q in range(n): a=math.pi/6+q*math.pi/3; V.append((cx+r*1.13*math.cos(a),0,cz+r*1.13*math.sin(a)))
                F+=[(b+q,b+(q+1)%n,b+n+(q+1)%n,b+n+q) for q in range(n)]
        me=bpy.data.meshes.new('g'); me.from_pydata(V,[],F); me.materials.append(m); cache[k]=fige(me,'SOLIDIFY',thickness=.012)
    o=bpy.data.objects.new('g',cache[k]); o.location=p; return lien(o,parent)

noir=mat('noir',(.022,.022,.024),0,.46,.1,220,.12); acier=mat('acier',(.56,.57,.58),1,.27,0,1,.07,(1.5,90,90)); chrome=mat('chrome',(.72,.72,.73),1,.09,0,1,.06)
gris=mat('gris',(.30,.31,.32),.9,.36,.08,260); blanc=mat('blanc',(.74,.74,.735),0,.38,.05,260); sombre=mat('sombre',(.045,.046,.049),.2,.46,.12,260,.12); vide_m=mat('trou',(.002,.002,.002),0,.8,0,1,0)
led_v=mat('ledv',(.1,1,.4),0,.3,var=0,emi=(.12,1,.42),force=7); led_b=mat('ledb',(.2,.5,1),0,.3,var=0,emi=(.2,.5,1),force=5); led_o=mat('ledo',(1,.5,.1),0,.3,var=0,emi=(1,.42,.06),force=6)
U=.4445; LR=4.4
facade=gris if not NUIT else sombre; cadre=blanc if not NUIT else noir; tiroir=acier if not NUIT else gris

def rj45(p,parent,m,rot=None):
    v=vide(p,rot,parent); boite((.118,.20,.082),(0,-.03,0),mat('plug',(.86,.88,.9),0,.12,var=.03,trans=.75),.008,v); boite((.13,.20,.105),(0,-.2,0),m,.03,v); boite((.05,.17,.014),(0,-.11,.06),m,.005,v,(rad(7),0,0)); return v
def serveur(z,n,typ,p,seed):
    q=random.Random(seed); H=U*n-.012; boite((LR,6.5,H),(0,3.27,z),noir,.01,p)
    for s in(-1,1):
        boite((.21,.12,H),(s*(LR/2+.105),-.02,z),facade,.02,p); boite((.13,.05,H*.55),(s*(LR/2+.1),-.1,z),sombre,.02,p)
        cyl(.035,.03,(s*(LR/2+.15),-.09,z+(H*.38 if n>1 else 0)),chrome,p,(rad(90),0,0),.006,24)
    if n==2 or typ=='sff':
        e=vide((-LR/2-.105+.0,-.128,z-H*.2),(0,rad(q.uniform(-3,3)),0),p); boite((.17,.006,.09),(0,0,0),mat('etiq',(.70,.68,.60),0,.7),0,e); texte('SRV-%02d'%q.randint(1,48),(0,-.004,0),.042,noir,(rad(90),0,0),e,.0004)
    if typ=='disques':
        nx,ny=(4,3) if n==2 else (4,1); w=LR/nx; h=H/ny
        for i in range(nx):
            for j in range(ny):
                x=-LR/2+w*(i+.5); zz=z-H/2+h*(j+.5); boite((w-.03,.1,h-.024),(x,-.015,zz),tiroir,.014,p); boite((w-.30,.03,h-.09),(x-.05,-.058,zz),noir,.01,p); grille(w-.34,h-.11,(x-.05,-.079,zz),facade,p)
                boite((.075,.06,h-.07),(x+w/2-.08,-.085,zz),facade,.018,p); boite((.05,.02,.1),(x+w/2-.08,-.118,zz-h*.18),mat('loquet',(.02,.23,.11),0,.35),.008,p)
                cyl(.012,.02,(x+w/2-.08,-.116,zz+h*.24),led_v if q.random()>.12 else led_o,p,(rad(90),0,0),0,12)
    elif typ=='sff':
        nx=24 if n==2 else 10; w=(LR-.5)/nx
        for i in range(nx):
            x=-LR/2+.02+w*(i+.5)
            if n==2: boite((w-.016,.1,H-.03),(x,-.015,z),tiroir,.01,p); grille(w-.05,H*.6,(x,-.072,z-.04),facade,p,.045,.015); boite((w-.05,.05,.07),(x,-.075,z+H*.36),facade,.012,p); cyl(.010,.02,(x,-.106,z+H*.36),led_v if q.random()>.1 else led_b,p,(rad(90),0,0),0,12)
            else: boite((w-.02,.1,H-.05),(x,-.015,z),tiroir,.01,p); grille(w-.13,H-.12,(x-.03,-.072,z),facade,p,.045,.015); cyl(.010,.02,(x+w/2-.045,-.07,z+.1),led_v,p,(rad(90),0,0),0,12)
        boite((.4,.06,H-.03),(LR/2-.23,-.01,z),facade,.012,p); cyl(.05,.03,(LR/2-.23,-.05,z+H*.2),chrome,p,(rad(90),0,0),.008,28); cyl(.02,.03,(LR/2-.23,-.06,z+H*.2),led_b,p,(rad(90),0,0),0,16)
    elif typ=='grille': boite((LR,.05,H),(0,.0,z),noir,.01,p); grille(LR-.1,H-.06,(0,-.05,z),facade,p); boite((.9,.03,.12),(-LR/2+.7,-.075,z),facade,.012,p); boite((.03,.03,H*.5),(LR/2-.2,-.075,z),led_b,.008,p)
    elif typ=='switch':
        boite((LR,.08,H),(0,-.01,z),facade,.012,p); P=[]
        for i in range(24):
            x=-LR/2+.32+i*.148+(i//6)*.06
            for s in(1,-1): boite((.128,.03,.105),(x,-.043,z+s*.085),noir,.006,p); boite((.102,.02,.076),(x,-.052,z+s*.085),vide_m,.002,p); P.append((x,-.05,z+s*.085)); cyl(.007,.012,(x-.03,-.052,z+s*.158),led_v if q.random()>.2 else led_o,p,(rad(90),0,0),0,10)
        for i in range(4): boite((.17,.05,.12),(LR/2-.42+(i%2)*.2,-.045,z+(.085 if i<2 else -.085)),acier,.008,p); boite((.13,.02,.08),(LR/2-.42+(i%2)*.2,-.07,z+(.085 if i<2 else -.085)),vide_m,.004,p)
        return P
def baie(x,y,contenu,seed,cables=True):
    p=vide((x,y,0)); q=random.Random(seed); z=.35
    for s in(-1,1):
        boite((.36,.5,21),(s*(LR/2+.42),.28,10.5),cadre,.03,p); boite((.05,.1,21),(s*(LR/2+.225),.05,10.5),acier,.01,p)
        for k in range(46): boite((.028,.02,.05),(s*(LR/2+.226),-.005,.5+k*U),vide_m,.003,p)
    cs=[mat('cab1',(.035,.14,.36),0,.40,.05,200),mat('cab2',(.33,.34,.34),0,.42,.05,200),mat('cab3',(.55,.33,.02),0,.40,.05,200),mat('cab4',(.03,.22,.10),0,.40,.05,200)]
    for n,t in contenu:
        P=serveur(z+U*n/2,n,t,p,q.randint(0,9999)); z+=U*n+.004
        if P and cables:
            for (a,b,c) in P:
                if q.random()<.72:
                    m=q.choices(cs,[6,5,2,2])[0]; rj45((a,b,c),p,m); s=1 if a>0 else -1; X=s*(LR/2+.42+q.uniform(-.1,.1)); d=q.uniform(.45,.85); tube([(a,b-.28,c),(a+s*.03,b-.28-d*.55,c-.07),(a+(X-a)*.5,b-.3-d,c-.22-q.random()*.22),(X,b-.45-q.random()*.12,c-.55),(X+q.uniform(-.05,.05),b-.36,c-1.7),(X,b-.36,.2)],.029,m,p)
    if cables:
        for s in(-1,1):
            for zz in(1.9,4.4,6.6,8.6,10.9,13.1): cyl(.17,.13,(s*(LR/2+.42),-.36,zz+q.uniform(-.2,.2)),mat('velcro',(.012,.012,.012),0,.9,.4,300),p,(0,rad(q.uniform(-4,4)),0),.02)
    return p
def salle(l=40):
    boite((l,l,.1),(0,-l/4,-.05),mat('sol',(.62,.62,.62) if not NUIT else (.03,.031,.033),0,.16 if NUIT else .22,.04,40,.1,vernis=.3),0)
def neons(e,col=(1,1,1)):
    for y in(-3,-9,-15): lampe((-2,y,23),(-2,y,0),14,e,col,1.1)

R=1.6
if nom=='baie':
    R=2.0; L=[(1,'switch'),(1,'sff'),(2,'disques'),(2,'sff'),(1,'grille'),(2,'disques'),(1,'switch'),(1,'sff'),(2,'sff'),(2,'disques'),(1,'grille'),(1,'switch'),(2,'sff'),(2,'disques'),(1,'sff'),(2,'grille'),(2,'disques'),(1,'switch'),(2,'sff'),(2,'disques'),(1,'sff'),(2,'grille'),(2,'disques'),(2,'sff'),(2,'disques'),(1,'grille'),(2,'sff')]
    for i in range(5): baie(i*5.6-5.6,0,L[i*3:]+L[:i*3],i+1)
    salle(70); boite((70,.2,40),(0,8,20),blanc,0)
    monde((.90,.95,1),.30); neons(3600,(1,.985,.95)); lampe((-14,-13,13),(2,0,9),9,3800,(.93,.97,1)); lampe((16,-10,12),(4,0,9),6,1500,(1,.97,.92))
    R=1.5; camera((-5.6,-11.8,10.9),(1.5,0,9.1),35,9,(.2,0,9.3),R)
elif nom=='cables':
    baie(0,0,[(2,'disques'),(1,'grille'),(2,'sff'),(2,'sff'),(1,'switch'),(1,'grille'),(1,'switch'),(2,'disques'),(1,'switch'),(2,'sff'),(1,'grille')],3); baie(5.6,0,[(2,'sff'),(1,'switch'),(2,'disques'),(2,'disques'),(1,'switch'),(2,'sff'),(1,'grille'),(2,'disques'),(1,'switch'),(2,'sff')],8)
    monde((.92,.96,1),.28); lampe((-5,-8,10),(0,0,4),4,900,(1,.98,.94)); lampe((7,-6,7),(1,0,4),3,420,(.9,.95,1))
    camera((-2.7,-4.6,5.34),(.25,-.15,3.99),45,8,(-.35,-.35,4.19),R)
elif nom=='cadenas':
    R=1.6; lait=mat('laiton',(.80,.56,.23),1,.24,0,1,.09,(90,1.5,90)); corps=mat('corps',(.50,.49,.47),1,.33,0,1,.12,(90,1.5,90),usure=.75); anse=mat('anse',(.60,.60,.60),1,.17,0,1,.1,usure=.45); grave=mat('grave',(.03,.03,.03),.5,.6)
    g=vide((0,0,0),(0,rad(4),rad(-16))); boite((1.0,.46,.86),(0,0,0),corps,.055,g,seg=6); [cyl(.036,.03,(x,-.232,z),anse,g,(rad(90),0,0),.01,32) for x in(-.42,.42) for z in(-.35,.35)]
    texte('HARDENED',(0,-.2335,.05),.085,grave,(rad(90),0,0),g,.001); texte('50 mm',(0,-.2335,-.075),.065,grave,(rad(90),0,0),g,.001); cyl(.05,.02,(0,0,-.43),noir,g)
    pts=[(-.31,0,.36),(-.31,0,.78)]+[(-.31*math.cos(a),0,.78+.33*math.sin(a)) for a in [math.pi*k/24 for k in range(1,24)]]+[(.31,0,.78),(.31,0,.36)]; tube(pts,.082,anse,g,poly=True)
    for s in(-1,1): cyl(.105,.03,(s*.31,0,.435),noir,g)
    ac=mat('chaine',(.40,.40,.39),1,.42,.25,60,.15,usure=.9)
    def maillon(p,rot): 
        q=[];l,r=.20,.155
        for k in range(17): a=-math.pi/2+math.pi*k/16; q.append((l+r*math.cos(a),r*math.sin(a),0))
        for k in range(17): a=math.pi/2+math.pi*k/16; q.append((-l+r*math.cos(a),r*math.sin(a),0))
        tube(q,.062,ac,None,True,True); o=C.objects[-1]; o.location=p; o.rotation_euler=rot
    for k in range(-9,10):
        x=k*.43; maillon((x,.02+.03*math.sin(k*2),.965+.028*x*x),(rad(90 if k%2 else 8),-math.atan(.056*x),rad(rnd.uniform(-4,4))))
    grille(9,6,(0,1.15,.4),facade,None,.17,.058); boite((9,.1,6),(0,1.9,.4),noir if NUIT else sombre,0)
    for x in(-2.6,2.6): boite((.3,.2,6),(x,1.08,.4),cadre,.03)
    monde((.9,.95,1),.30); lampe((-3,-3,3),(0,0,.3),1.8,150,(1,.96,.90)); lampe((3.4,-2.2,1.6),(0,0,.3),1.6,60,(.86,.93,1))
    camera((1.35,-5.2,.75),(.12,0,.36),66,6.5,(0,-.24,.1),R)
elif nom=='poste':
    bois=veines('bois',(.12,.066,.034),(.29,.18,.10),.42); boite((26,9,.35),(0,1.4,-.175),bois,.04)
    def ecran(x,y,rot,f,e):
        v=vide((x,y,0),(0,0,rad(rot))); boite((6.2,.2,3.62),(0,0,3.35),noir,.05,v); boite((3,.5,2),(0,.25,3.3),noir,.15,v)
        me=bpy.data.meshes.new('e'); me.from_pydata([(-3.02,-.106,1.65),(3.02,-.106,1.65),(3.02,-.106,5.05),(-3.02,-.106,5.05)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]; me.materials.append(image('e'+f,f,.28,e)); lien(bpy.data.objects.new('e',me),v)
        cyl(.22,2.6,(0,.5,1.5),acier,v); boite((2.5,1.9,.09),(0,.5,.05),acier,.04,v)
    e=1.5 if NUIT else 1.7; ecran(-3.0,2.9,11,'ecran2.png',e); ecran(3.25,2.7,-13,'ecran1.png',e)
    k=vide((-.2,-.75,0),(0,0,rad(3))); boite((4.35,1.45,.13),(0,0,.12),noir if NUIT else gris,.05,k,(rad(3.5),0,0)); tm=mat('touche',(.05,.052,.055) if NUIT else (.78,.78,.775),0,.5,.12,320); ta=mat('touchea',(.02,.33,.16),0,.48,.1,320); lg=mat('legende',(.7,.72,.74) if NUIT else (.08,.08,.085),0,.6,var=0)
    rangs=["1234567890°+","AZERTYUIOP^$","QSDFGHJKLMÙ*","WXCVBN,;:!<>"]
    for j,rg in enumerate(rangs):
        for i,c in enumerate(rg):
            x=-1.9+i*.278+j*.09+.1; y=.44-j*.262; z=.235+(y)*.061+.002*rnd.random(); boite((.245,.235,.11),(x,y,z),ta if c in '°' else tm,.03,k,(rad(3.5),0,0)); texte(c,(x-.05,y+.045,z+.0565),.085,lg,(rad(3.5),0,0),k,.0004)
        boite((.40,.235,.11),(1.86,.44-j*.262,.235+(.44-j*.262)*.061),tm,.03,k,(rad(3.5),0,0))
    boite((1.7,.235,.11),(-.2,-.61,.2),tm,.03,k,(rad(3.5),0,0)); [boite((.32,.235,.11),(x,-.61,.2),tm,.03,k,(rad(3.5),0,0)) for x in(-1.8,-1.44,.9,1.26,1.62,1.95)]
    s=boite((.62,1.08,.36),(3.0,-.75,.17),noir if NUIT else blanc,.17,None,(0,0,rad(-8)),8); cyl(.05,.1,(2.98,-.42,.35),gris,None,(0,rad(90),0))
    cer=mat('cer',(.82,.81,.78),0,.17,vernis=.6) if not NUIT else mat('cer',(.05,.12,.085),0,.2,vernis=.6)
    t=cyl(.42,.95,(4.7,-.35,.475),cer,None,None,.035,72); cyl(.375,.02,(4.7,-.35,.945),mat('cafe',(.035,.015,.006),0,.04,var=0),None,None,0,64); 
    tr=[(.40*math.cos(a),.40*math.sin(a),0) for a in [2*math.pi*i/64 for i in range(64)]]; o=tube(tr,.026,cer,None,True,True); o.location=(4.7,-.35,.955); o=tube([(.36,0,.3),(.62,0,.24),(.72,0,0),(.6,0,-.24),(.36,0,-.27)],.052,cer); o.location=(4.7,-.35,.5); o.rotation_euler=(0,0,rad(-35))
    b=boite((1.5,2.1,.13),(-4.5,-.65,.065),mat('carnet',(.02,.02,.022),0,.55,.3,120),.03,None,(0,0,rad(14))); cyl(.042,1.5,(-4.35,-.7,.172),acier,None,(rad(90),0,rad(-22)),.012)
    boite((30,.2,16),(0,7.5,5),mat('mur',(.40,.41,.41),0,.85,.15,30),0)
    monde((.55,.68,.9),.16); lampe((-7.2,3.0,6.2),(-2,1,0),.8,700,(1,.76,.48)); lampe((13,-3,8),(1,1,1),6,1500,(.74,.86,1)); lampe((-8,6.2,7),(-6,7.5,4),1,140,(1,.76,.48))
    for x,y,rr,cc in((1.9,.95,6,(.72,.60,.16)),(2.6,.7,-9,(.70,.42,.40))): v=vide((x-6.6,y-.1,.004),(0,0,rad(rr))); boite((.62,.62,.008),(0,0,0),mat('note%d'%(rr+20),cc,0,.85),0,v); texte('ticket 4821\nrappeler Léa' if rr>0 else 'VPN :\nvoir logs',(-.24,.08,.0055),.085,noir,(0,0,0),v,.0002,'LEFT')
    tube([(.3,.1,.06),(.5,.9,.03),(-.2,1.9,.03),(.4,3.4,.03),(.2,5.5,.03)],.028,noir); tube([(3.0,-.2,.12),(3.2,.6,.03),(2.4,1.6,.03),(2.9,3.6,.03),(2.6,5.6,.03)],.02,noir)
    camera((2.9,-9.6,4.7),(.55,1.0,2.05),36,6,(1.2,1.6,1.8),R)
elif nom=='carte':
    boite((24,24,.16),(0,0,-.085),mat('fr4',(.02,.05,.035),0,.5),.01)
    me=bpy.data.meshes.new('pcb'); me.from_pydata([(-12,-12,0),(12,-12,0),(12,12,0),(-12,12,0)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate([(0,0),(2.6,0),(2.6,2.6),(0,2.6)])]; me.materials.append(image('pcb','pcb-couleur.png',.33,0,True,'pcb-metal.png','pcb-relief.png',1,.35)); lien(bpy.data.objects.new('pcb',me))
    nick=mat('nickel',(.58,.575,.56),1,.34,0,1,.07,(120,1.5,120),usure=.28); grav=mat('grav',(.16,.16,.16),1,.62)
    v=vide((0,0,0),(0,0,rad(0))); boite((5.3,5.3,.22),(0,0,.11),noir,.05,v); boite((4.3,4.3,.09),(0,0,.26),mat('sub',(.012,.05,.032),0,.34),.02,v); boite((3.7,3.7,.24),(0,0,.40),nick,.13,v,seg=6); boite((3.15,3.15,.14),(0,0,.55),nick,.09,v,seg=6)
    for t,y,s in(('OB-137',.72,.40),('3.60 GHZ  8C/16T',.24,.215),('SR2K9  L548C317',-.09,.185),('L 0412  A',-.40,.15)): texte(t,(-1.2,y,.6205),s,grav,(0,0,0),v,.0006,'LEFT')
    boite((.3,.3,.002),(1.0,-.95,.621),grav,0,v)
    tube([(-2.95,2.3,.32),(-2.95,-2.55,.36),(-3.25,-2.7,.36)],.055,chrome,v); 
    for y in(-1,1): boite((5.7,.32,.09),(0,y*2.42,.42),acier,.03,v)
    capo=mat('capo',(.02,.02,.022),0,.33); capt=mat('capt',(.62,.63,.64),1,.22)
    for x,y in [(-5.0,3.9),(-5.0,2.7),(-5.0,1.5),(-5.0,.3),(-5.0,-.9),(-3.5,4.7),(-2.3,4.7),(-1.1,4.7),(.1,4.7),(1.3,4.7),(-6.1,3.3),(-6.1,2.1),(-6.1,.9)]: cyl(.33,.74,(x,y,.37),capt,None,None,.05); cyl(.35,.05,(x,y,.04),capo); cyl(.27,.004,(x,y,.742),capt,None,None,0); boite((.20,.40,.004),(x-.13,y,.745),mat('pastille',(.02,.10,.34),0,.45),0); texte('820\n2.5V',(x+.1,y,.745),.10,capo,(0,0,rad(12)),None,.0004)
    for i in range(7): boite((.62,.62,.38),(-7.4,4.2-i*.82,.19),mat('self',(.13,.13,.135),.2,.5,.3,80),.05); texte('R15',(-7.4,4.2-i*.82,.383),.18,blanc,(0,0,rad(90)),None,.001)
    boite((1.5,.55,.006),(-1.6,3.45,.004),mat('etq',(.72,.71,.67),0,.7),0); texte('S/N 4C0A-1187-92',(-1.6,3.52,.009),.13,capo,(0,0,0),None,.0003); texte('||| || |||| | || ||| |',(-1.6,3.33,.009),.15,capo,(0,0,0),None,.0003)
    for i in range(4):
        x=3.9+i*.62; boite((.40,12,.52),(x,0,.26),noir if i%2 else mat('slot',(.10,.16,.24),0,.45,.1,200),.03); boite((.09,11.2,.02),(x,0,.515),vide_m,0)
        for k in range(70): boite((.05,.03,.012),(x-.075,-5.4+k*.156,.522),mat('or',(.75,.52,.2),1,.3),0)
        boite((.34,.42,.72),(x,6.15,.36),mat('loq',(.72,.72,.70),0,.45),.05)
    q=random.Random(3); vus=[]; CAPS=[(-5.0,3.9),(-5.0,2.7),(-5.0,1.5),(-5.0,.3),(-5.0,-.9),(-3.5,4.7),(-2.3,4.7),(-1.1,4.7),(.1,4.7),(1.3,4.7),(-6.1,3.3),(-6.1,2.1),(-6.1,.9)]; PUCES=[(-1.2,-4.9,1.5),(1.6,-5.1,1.1),(-5.3,-3.9,1.3),(-4.2,-6.3,1.0),(-4.6,-2.5,.7)]
    for _ in range(2600):
        x,y=q.uniform(-9,3.2),q.uniform(-9,8)
        if abs(x)<3.5 and abs(y)<3.0 or any(math.hypot(x-a,y-b)<.5 for a,b in CAPS) or (x<-6.9 and y>-1.4) or (abs(x+1.6)<1 and abs(y-3.45)<.5) or any(abs(x-a)<c/2+.3 and abs(y-b)<c/2+.3 for a,b,c in PUCES) or any(abs(x-a)<.24 and abs(y-b)<.24 for a,b in vus) or (vus.append((x,y)) or False): continue
        a=q.choice((0,90)); m=q.choice((mat('res',(.03,.03,.032),0,.4),mat('cond',(.42,.29,.17),0,.45))); w,h=q.choice(((.2,.1),(.16,.08),(.32,.16))); boite((w*.7,h,h*.6),(x,y,h*.3),m,.006,None,(0,0,rad(a)))
        for s in(-1,1): d=s*w*.42; boite((w*.2,h,h*.62),(x+(d if a==0 else 0),y+(0 if a==0 else d),h*.31),capt,.006,None,(0,0,rad(a)))
    for x,y,s in PUCES:
        boite((s,s,.14),(x,y,.12),mat('puce',(.022,.022,.024),0,.52,.2,140),.02); texte('OB%d'%(s*730),(x,y+.1,.1905),s*.17,mat('serig',(.42,.42,.42),0,.7),(0,0,0),None,.0004)
        n=int(s/.1)
        for k in range(n):
            d=-s/2+.05+k*(s-.1)/(n-1)
            for ax in range(4): c=(x+d,y+(s/2+.06)*(1 if ax else -1),.05) if ax<2 else (x+(s/2+.06)*(1 if ax>2 else -1),y+d,.05); boite((.045,.15,.03) if ax<2 else (.15,.045,.03),c,capt,.006)
    if NUIT: monde((.4,.5,.6),.02); lampe((-6,5,6),(0,0,.4),2.5,330,(.8,.9,1),1.2); lampe((5,-7,5),(0,0,.4),1.5,110,(1,.86,.7)); lampe((0,9,3),(0,0,.4),5,190,(.85,.93,1),.8)
    else: monde((.95,.97,1),.35); lampe((-7,6,9),(0,0,.4),3.5,1050,(1,.97,.93)); lampe((7,-6,6),(0,0,.4),3,260,(.88,.94,1))
    camera((-4.1,-8.4,7.6),(-.55,-.55,.2),44,9,(-.6,-.8,.5),R)
elif nom=='livre':
    R=1.5; bois=veines('chene',(.27,.165,.09),(.52,.37,.23),.46) if not NUIT else veines('chene',(.035,.02,.012),(.12,.07,.04),.42); boite((40,30,.4),(0,4,-.2),bois,.05)
    papier=mat('tranche',(.80,.775,.71),0,.85,.35,60,0,(1,1,45)); couv=mat('couv',(.012,.12,.062),0,.6,.35,240)
    b=vide((0,0,0),(0,0,rad(-9)))
    L_,H_=2.2,3.0
    def haut(t): return .035+.37*(1-math.exp(-t*7.5))*(1-.55*t**1.6)
    for s,f in((-1,'page1.png'),(1,'page2.png')):
        n=60; V=[];F=[]; prof=[(s*L_*k/n,haut(k/n)) for k in range(n+1)]
        for x,z in prof: V+=[(x,-H_/2,z),(x,H_/2,z)]
        F=[(2*k,2*k+2,2*k+3,2*k+1) for k in range(n)]; me=bpy.data.meshes.new('p'); me.from_pydata(V,[],F); u=me.uv_layers.new()
        for po in me.polygons:
            po.use_smooth=True
            for li in po.loop_indices: vi=me.loops[li].vertex_index; k=vi//2; u.data[li].uv=((k/n if s>0 else 1-k/n),vi%2)
        m=image('pg'+f,f,.78); me.materials.append(m); lien(bpy.data.objects.new('p',me),b)
        V=[];F=[] # bloc de pages sous la feuille
        for x,z in prof: V+=[(x*.995,-H_/2+.012,z-.004),(x*.995,H_/2-.012,z-.004),(x*.995,-H_/2+.012,.03),(x*.995,H_/2-.012,.03)]
        for k in range(n): a=4*k; F+=[(a,a+2,a+6,a+4),(a+1,a+5,a+7,a+3)]
        a=4*n; F.append((a,a+1,a+3,a+2)); me=bpy.data.meshes.new('t'); me.from_pydata(V,[],F); me.materials.append(papier); lien(bpy.data.objects.new('t',me),b)
        for e in(.05,.11): # deux feuilles qui se soulèvent
            if s>0: 
                V=[];F=[]
                for k in range(n+1): t=k/n; V+=[(L_*t*(1-.12*e*4),-H_/2,haut(t)+e*1.9*t**1.5),(L_*t*(1-.12*e*4),H_/2,haut(t)+e*1.5*t**2)]
                me=bpy.data.meshes.new('f'); me.from_pydata(V,[],[(2*k,2*k+2,2*k+3,2*k+1) for k in range(n)]); u=me.uv_layers.new()
                for po in me.polygons:
                    po.use_smooth=True
                    for li in po.loop_indices: vi=me.loops[li].vertex_index; u.data[li].uv=(vi//2/n,vi%2)
                me.materials.append(m); lien(bpy.data.objects.new('f',me),b)
    boite((4.6,3.16,.045),(0,0,.022),couv,.02,b); 
    ru=mat('ruban',(.015,.20,.10),0,.55,.3,200); V=[];F=[]
    for k in range(40): t=k/39; V+=[(.05+.10*math.sin(t*4),1.5-t*3.9,.07+.05*math.sin(t*3)-(.05*max(0,t-.8)*5)),(.15+.10*math.sin(t*4),1.5-t*3.9,.07+.05*math.sin(t*3)-(.05*max(0,t-.8)*5))]
    me=bpy.data.meshes.new('r'); me.from_pydata(V,[],[(2*k,2*k+2,2*k+3,2*k+1) for k in range(39)]); [setattr(q,'use_smooth',True) for q in me.polygons]; me.materials.append(ru); lien(bpy.data.objects.new('r',me),b).modifiers.new('s','SOLIDIFY').thickness=.006
    st=vide((2.75,-1.0,.06),(0,0,rad(24))); cyl(.052,1.25,(0,0,0),noir,st,(rad(90),0,0),.012); cyl(.054,.16,(0,.28,0),chrome,st,(rad(90),0,0),.006); cyl(.05,.24,(0,-.72,0),acier,st,(rad(90),0,0),0,48,.012); boite((.03,.5,.018),(0,.42,.06),chrome,.006,st)
    cer=mat('tasse',(.80,.79,.76),0,.2,vernis=.6); cyl(.48,.85,(-3.5,2.4,.43),cer,None,None,.05,72); cyl(.43,.02,(-3.5,2.4,.85),mat('cafe',(.035,.015,.006),0,.04,var=0),None,None,0,64); o=tube([(.45*math.cos(2*math.pi*i/64),.45*math.sin(2*math.pi*i/64),0) for i in range(64)],.028,cer,None,True,True); o.location=(-3.5,2.4,.86)
    if NUIT: monde((.35,.42,.55),.02); lampe((-3.2,3.6,3.8),(0,0,.2),.8,95,(1,.76,.5)); lampe((6,2,4),(0,0,.2),3,38,(.6,.78,1))
    else: monde((.93,.96,1),.4); lampe((-7,5,6),(0,0,.2),4.5,720,(1,.965,.91)); lampe((5,-6,6),(0,0,.2),4,70)
    camera((-.9,-5.7,4.3),(.05,-.02,.12),46,8,(-.1,-.1,.35),R)

r=S.render; r.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=ech; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=7; c.transparent_max_bounces=6; c.sample_clamp_indirect=6
r.threads_mode='FIXED'; r.threads=int(os.environ.get('FILS','9')); r.use_persistent_data=False; S.view_settings.view_transform='AgX'; 
try: S.view_settings.look='AgX - Medium High Contrast'
except Exception: pass
S.view_settings.exposure={'baie':.1,'cables':.1,'cadenas':.1,'poste':.45,'carte':.15,'livre':-.1}[nom]
M=os.environ.get('MOITIE') # « g » ou « d » : la moitié de l'image, avec 128 px de chevauchement
if M:
    r.use_border=r.use_crop_to_border=True; k=64/larg
    r.border_min_y,r.border_max_y=0,1; r.border_min_x,r.border_max_x=(0,.5+k) if M=='g' else (.5-k,1)
r.image_settings.file_format='PNG'; r.filepath=sortie; bpy.ops.render.render(write_still=True)
import resource; print('pic', resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024, 'Mo')
