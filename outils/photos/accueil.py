# Les quatre images d'accueil d'OpenBook, calculées avec Blender Cycles. Voir README.md.
# Usage : python accueil.py -- port|coffre|phare|puce largeur échantillons sortie.png
import bpy, sys, math, random, os
from mathutils import Vector
nom,larg,ech,sortie=sys.argv[-4:]; larg=int(larg); ech=int(ech)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection; rnd=random.Random(7); rad=math.radians

def lien(o,p=None):
    C.objects.link(o); o.parent=p; return o
def mat(n,col,met=0,rug=.5,emi=None,force=0,bruit=0,ech_b=30,brosse=None,vernis=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; i=b.inputs
    i['Base Color'].default_value=(*col,1); i['Metallic'].default_value=met; i['Roughness'].default_value=rug; i['Coat Weight'].default_value=vernis
    if emi: i['Emission Color'].default_value=(*emi,1); i['Emission Strength'].default_value=force
    if bruit or brosse:
        t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=ech_b; t.inputs['Detail'].default_value=6; c=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=brosse or (1,1,1)
        L.new(c.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs['Vector']); r=N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=max(.03,rug-.12); r.inputs['To Max'].default_value=rug+.14; L.new(t.outputs[0],r.inputs[0]); L.new(r.outputs[0],i['Roughness'])
        u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bruit or .1; u.inputs['Distance'].default_value=.02; L.new(t.outputs[0],u.inputs['Height']); L.new(u.outputs[0],i['Normal'])
    return m
cache={}
def boite(t,p,m,parent=None,rot=None,bis=.02):
    k=(tuple(round(x,3) for x in t),m.name,bis)
    if k not in cache:
        import bmesh; me=bpy.data.meshes.new('b'); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co=Vector((v.co.x*t[0],v.co.y*t[1],v.co.z*t[2]))
        if bis: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bis,min(t)*.4),segments=2,profile=.6,affect='EDGES')
        bm.to_mesh(me); bm.free(); me.materials.append(m); cache[k]=me
    o=bpy.data.objects.new('b',cache[k]); o.location=p
    if rot: o.rotation_euler=rot
    return lien(o,parent)
def maille(V,F,m,parent=None,lisse=False):
    me=bpy.data.meshes.new('m'); me.from_pydata(V,[],F); me.materials.append(m); me.validate()
    if lisse: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return lien(bpy.data.objects.new('m',me),parent)
def tour(profil,m,parent=None,n=128,p=(0,0,0),rot=None,arete=30): # solide de révolution autour de z ; profil = [(rayon, hauteur)]
    V=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for r,z in profil for i in range(n)]
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profil)-1) for i in range(n)]
    o=maille(V,F,m,parent,True); o.data.set_sharp_from_angle(angle=rad(arete)); o.location=p
    if rot: o.rotation_euler=rot
    return o
def lampe(p,cible,t,w,col,forme=None):
    l=bpy.data.lights.new('l','AREA'); l.energy=w; l.size=t; l.color=col
    if forme: l.shape='RECTANGLE'; l.size_y=forme
    o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(Vector(cible)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return lien(o)
def point(p,w,col,r=.1):
    l=bpy.data.lights.new('p','POINT'); l.energy=w; l.color=col; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); o.location=p; return lien(o)
def camera(p,cible,mm,f=None,net=None):
    c=bpy.data.cameras.new('c'); c.lens=mm; c.clip_end=20000
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(net or cible)-Vector(p)).length
    o=bpy.data.objects.new('c',c); o.location=p; o.rotation_euler=(Vector(cible)-Vector(p)).to_track_quat('-Z','Y').to_euler(); lien(o); S.camera=o
def monde(): 
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; return w.node_tree.nodes,w.node_tree.links,w.node_tree.nodes['Background']
def soleil(elev,azim,force,taille=1.2): # ciel physique avec disque solaire
    N,L,b=monde(); t=N.new('ShaderNodeTexSky'); t.sky_type='MULTIPLE_SCATTERING'; t.sun_elevation=rad(elev); t.sun_rotation=rad(azim); t.sun_size=rad(taille); t.sun_intensity=.6; t.air_density=1.3
    L.new(t.outputs[0],b.inputs[0]); b.inputs[1].default_value=force
def ciel(paliers,force=1,etoiles=0): # dégradé vertical, avec étoiles
    N,L,b=monde(); c=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); L.new(c.outputs['Generated'],s.inputs[0]); r=N.new('ShaderNodeValToRGB'); L.new(s.outputs[2],r.inputs[0]); e=r.color_ramp.elements
    while len(e)<len(paliers): e.new(.5)
    for k,(p,col) in enumerate(paliers): e[k].position=p; e[k].color=(*col,1)
    sortie_=r.outputs[0]
    if etoiles:
        v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=300; L.new(c.outputs['Generated'],v.inputs['Vector']); q=N.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value=.075; q.inputs['From Max'].default_value=.02; q.inputs['To Max'].default_value=etoiles; L.new(v.outputs['Distance'],q.inputs[0])
        h=N.new('ShaderNodeMapRange'); h.inputs['From Min'].default_value=.05; h.inputs['From Max'].default_value=.4; L.new(s.outputs[2],h.inputs[0]); x=N.new('ShaderNodeMath'); x.operation='MULTIPLY'; L.new(q.outputs[0],x.inputs[0]); L.new(h.outputs[0],x.inputs[1])
        sc=N.new('ShaderNodeSeparateColor'); L.new(v.outputs['Color'],sc.inputs[0]); y=N.new('ShaderNodeMath'); y.operation='MULTIPLY'; L.new(x.outputs[0],y.inputs[0]); pw=N.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=5; L.new(sc.outputs[0],pw.inputs[0]); L.new(pw.outputs[0],y.inputs[1])
        a=N.new('ShaderNodeVectorMath'); a.operation='ADD'; L.new(r.outputs[0],a.inputs[0]); L.new(y.outputs[0],a.inputs[1]); sortie_=a.outputs[0]
    L.new(sortie_,b.inputs[0]); b.inputs[1].default_value=force
def mer(cote,rep,res,vent,houle,m,p=(0,0,0),graine=3):
    me=bpy.data.meshes.new('mer'); me.from_pydata([(0,0,0),(1,0,0),(0,1,0)],[],[(0,1,2)]); me.materials.append(m); o=lien(bpy.data.objects.new('mer',me)); o.location=p
    k=o.modifiers.new('o','OCEAN'); k.geometry_mode='GENERATE'; k.repeat_x=k.repeat_y=rep; k.resolution=k.viewport_resolution=res; k.spatial_size=cote; k.size=1; k.wind_velocity=vent; k.wave_scale=houle; k.choppiness=1.1; k.random_seed=graine; k.time=4; k.wave_scale_min=.02; return o
def maths(N,L,op,a,b=None,borne=False):
    q=N.new('ShaderNodeMath'); q.operation=op; q.use_clamp=borne
    for k,x in enumerate((a,b)):
        if x is None: continue
        if isinstance(x,(int,float)): q.inputs[k].default_value=x
        else: L.new(x,q.inputs[k])
    return q.outputs[0]

expo=0
if nom=='port':
    # Un porte-conteneurs vu du ciel, soleil rasant. 1 unité = 1 m, la proue vers +x.
    eau=mat('eau',(.004,.035,.038),0,.06); N=eau.node_tree.nodes; L=eau.node_tree.links; b=N['Principled BSDF']; b.inputs['IOR'].default_value=1.33
    g=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],s.inputs[0]); x,y=s.outputs[0],maths(N,L,'ABSOLUTE',s.outputs[1]); f=lambda o,a,c=None,z=False: maths(N,L,o,a,c,z)
    arr=f('SUBTRACT',112,x) # distance derrière la proue
    bord=f('ADD',f('MULTIPLY',arr,.20),1); ecart=f('DIVIDE',f('SUBTRACT',y,bord),f('ADD',f('MULTIPLY',f('MAXIMUM',arr,0),.03),2.2)); onde=f('EXPONENT',f('MULTIPLY',f('MULTIPLY',ecart,ecart),-1)); onde=f('MULTIPLY',onde,f('EXPONENT',f('MULTIPLY',f('MAXIMUM',arr,0),-.006)))
    coque=f('EXPONENT',f('MULTIPLY',f('ABSOLUTE',f('SUBTRACT',y,17)),-.33)); coque=f('MULTIPLY',coque,f('MULTIPLY',f('GREATER_THAN',x,-114),f('MULTIPLY',f('SUBTRACT',92,x),.02,True)))
    sil=f('MULTIPLY',f('EXPONENT',f('MULTIPLY',f('POWER',f('DIVIDE',y,16),4),-1)),f('LESS_THAN',x,-108)); sil=f('MULTIPLY',sil,f('EXPONENT',f('MULTIPLY',f('ADD',x,108),.0045)))
    t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.22; t.inputs['Detail'].default_value=12; t.inputs['Roughness'].default_value=.72; t.inputs['Distortion'].default_value=1.2; L.new(g.outputs['Position'],t.inputs['Vector'])
    tout=f('MULTIPLY',f('MAXIMUM',f('MAXIMUM',onde,coque),sil),f('SUBTRACT',1,f('MULTIPLY',f('SUBTRACT',x,96),.07),True)); r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.44; r.inputs['From Max'].default_value=.62; L.new(f('ADD',f('MULTIPLY',tout,.55),f('MULTIPLY',f('SUBTRACT',t.outputs[0],.5),f('ADD',tout,.15))),r.inputs[0]); r.inputs['From Min'].default_value=.18; r.inputs['From Max'].default_value=.62
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs['A'].default_value=(.004,.035,.038,1); mx.inputs['B'].default_value=(.85,.92,.92,1); L.new(r.outputs[0],mx.inputs['Factor']); L.new(mx.outputs['Result'],b.inputs['Base Color']); L.new(f('ADD',f('MULTIPLY',r.outputs[0],.6),.06),b.inputs['Roughness'])
    mer(300,8,15,7,.5,eau,(-1950,-450,0))
    noir=mat('coque',(.012,.045,.034),.2,.35,vernis=.3); rouge=mat('oeuvre',(.32,.03,.02),0,.5); pont=mat('pont',(.16,.055,.035),0,.6); blanc=mat('blanc',(.85,.85,.83),0,.35); vitre=mat('vitre',(.01,.02,.025),0,.05); gris=mat('gris',(.35,.36,.36),.3,.5)
    def demi(u): # demi-largeur le long de la coque, u de 0 (poupe) à 1 (proue)
        return 16*(1 if u<.74 else max(0,1-((u-.74)/.26)**2.1))*(1 if u>.05 else .86+.14*u/.05)
    n=80; V=[];F=[]
    for z,k,dx in((-3,.80,-9),(2.2,.93,-5),(2.2,.93,-5),(13,1,0),(15,1.01,1)):
        for sg in(1,-1):
            for i in range(n+1): u=i/n; V.append((-112+u*(224+dx),sg*demi(u)*(k if u>.6 else min(1,k+.1)),z))
    for j in range(4):
        a,c=j*2*(n+1),(j+1)*2*(n+1)
        for q in(0,n+1):
            for i in range(n): F.append((a+q+i,a+q+i+1,c+q+i+1,c+q+i))
        F.append((a,c,c+n+1,a+n+1))
    o=maille(V,F,noir,lisse=False); o.data.materials.append(rouge)
    for p_ in o.data.polygons:
        if p_.center.z<2.3: p_.material_index=1
    a=3*2*(n+1); maille(V[a:a+2*(n+1)],[(i,i+1,n+2+i,n+1+i) for i in range(n)],pont)
    # conteneurs : tôle ondulée, une palette tenue autour du vert, avec quelques accents chauds
    pal=[(.012,.16,.095),(.02,.26,.16),(.006,.085,.06),(.05,.38,.26),(.72,.70,.64),(.75,.25,.035),(.62,.09,.03),(.02,.12,.2)]; poids=[7,7,6,4,5,4,2,3]; ct=[mat('ct%d'%i,c,.1,.42) for i,c in enumerate(pal)]
    cont=[]
    for m in ct:
        V=[];F=[]; Lx,Ly,Lz=12.0,2.36,2.56; k=0
        me=boite((Lx,Ly,Lz),(0,0,-500),m,bis=.03).data; import bmesh; bm=bmesh.new(); bm.from_mesh(me)
        for i in range(30): # nervures verticales sur les flancs, transversales sur le toit
            xx=-Lx/2+.35+i*(Lx-.7)/29
            for t_,p_ in(((.19,.05,Lz-.3),(xx,-Ly/2-.02,0)),((.19,.05,Lz-.3),(xx,Ly/2+.02,0)),((.19,Ly-.3,.04),(xx,0,Lz/2+.015))):
                v=bmesh.ops.create_cube(bm,size=1)['verts']
                for w in v: w.co=Vector((w.co.x*t_[0]+p_[0],w.co.y*t_[1]+p_[1],w.co.z*t_[2]+p_[2]))
        ne=bpy.data.meshes.new('ct'); bm.to_mesh(ne); bm.free(); ne.materials.append(m); cont.append(ne)
    for bay in range(14):
        x0=-68+bay*12.9+(6 if bay>9 else 0)
        if bay==3: continue
        u=(x0+6+112)/224; nb=int(min(demi(u),15.4)/2.5+ .1); base=[6,6,6,0,7,7,8,8,8,7,7,6,5,4][bay]
        for j in range(-nb,nb):
            h=max(2,base+rnd.choice([0,0,0,0,-1,-1,-2])); 
            for z in range(h): o=bpy.data.objects.new('ct',rnd.choices(cont,poids)[0]); o.location=(x0+rnd.uniform(-.05,.05),(j+.5)*2.5,16.6+z*2.62); lien(o)
        boite((.5,31,14),(x0+6.45,0,21),gris,bis=0) if u<.8 else None
    x0=-68+3*12.9; boite((9,27,30),(x0,0,30),blanc,bis=.3); boite((10,33,3.4),(x0+.4,0,46.5),blanc,bis=.3); boite((10.3,32,1.5),(x0+.45,0,46.7),vitre,bis=.1); boite((5,12,3),(x0-1,0,49.6),blanc,bis=.2); boite((.6,.6,9),(x0-1,0,55),blanc,bis=.1); boite((.4,7,.4),(x0-1,0,56),blanc,bis=.05)
    for z in range(6): boite((9.2,24,1),(x0+.05,0,20+z*4),vitre,bis=0)
    boite((11,11,20),(-92,0,25),noir,bis=.8); boite((9,9,3),(-92,0,36),blanc,bis=.4)
    for i in range(4): tour([(0,0),(.9,0),(.9,4),(0,4)],gris,n=24,p=(-94+i%2*3.5,-2+i//2*4,37))
    soleil(3.2,-66,.17); l=bpy.data.lights.new('s','SUN'); l.energy=5; l.color=(1,.50,.20); l.angle=rad(1.5); o=lien(bpy.data.objects.new('s',l)); a,h=rad(158),rad(11); o.rotation_euler=Vector((math.cos(a)*math.cos(h),math.sin(a)*math.cos(h),math.sin(h))).to_track_quat('Z','Y').to_euler()
    lampe((260,-260,160),(0,0,10),160,260000,(.60,.85,1)); camera((232,-196,118),(4,6,18),48); expo=.2
elif nom=='coffre':
    # Une porte de coffre ronde, entrouverte. L'axe du passage est y, la caméra regarde vers +y. 1 unité = 1 m.
    acier=mat('acier',(.50,.53,.52),1,.27,brosse=(1,1,60),bruit=.05,ech_b=2); sombre=mat('sombre',(.045,.075,.062),1,.36,bruit=.12,ech_b=6); laiton=mat('laiton',(.86,.55,.20),1,.2,bruit=.04,ech_b=9); mur=mat('mur',(.012,.032,.024),.6,.42,bruit=.2,ech_b=5); sol=mat('sol',(.008,.014,.012),0,.09,bruit=.02,ech_b=3); chrome=mat('chrome',(.75,.78,.77),1,.09); lueur=mat('lueur',(1,.6,.2),0,.5,emi=(1,.52,.16),force=9)
    R=2.6; H=2.75; axe=(rad(90),0,0) # z local -> -y
    boite((60,60,.1),(0,-10,-.05),sol,bis=0)
    n=160; V=[];F=[] # mur percé d'un cercle
    for i in range(n):
        a=2*math.pi*i/n; c,s_=math.cos(a),math.sin(a); k=14/max(abs(c),abs(s_)); V+=[(3.12*c,0,H+3.12*s_),(k*c,0,H+k*s_)]
    maille(V,[(2*i,2*i+1,(2*i+3)%(2*n),(2*i+2)%(2*n)) for i in range(n)],mur)
    tour([(3.7,0),(3.7,.22),(3.62,.3),(3.2,.3),(3.12,.22),(3.12,-.2),(2.98,-.2),(2.98,-.55),(2.84,-.55),(2.84,-.95),(2.7,-.95),(2.7,-1.7)],acier,p=(0,0,H),rot=axe)
    tour([(3.12,.31),(3.14,.335),(3.2,.335),(3.22,.31)],laiton,p=(0,0,H),rot=axe)
    for i in range(36): a=2*math.pi*i/36; tour([(0,.38),(.05,.38),(.07,.36),(.07,.28)],chrome,n=20,p=(3.42*math.cos(a),0,H+3.42*math.sin(a)),rot=axe)
    for q in range(-3,4): # panneaux du mur
        if abs(q)>1:
            for z in(1.4,4.2,7): boite((2.7,.16,2.6),(q*2.9+(1 if q>0 else -1)*.2,-.06,z),mur,bis=.05)
    # la salle : casiers de laiton et lumière chaude
    for sg in(-1,1):
        for y in range(9):
            for z in range(8): boite((.1,.86,.56),(sg*2.35,2.2+y*.9,.55+z*.6),laiton,bis=.03); boite((.04,.12,.12),(sg*2.28,2.2+y*.9,.55+z*.6),chrome,bis=.02)
    for x in range(-2,3):
        for z in range(8): boite((.86,.1,.56),(x*.9,10.3,.55+z*.6),laiton,bis=.03)
    boite((5.4,9,.1),(0,6,5.45),sombre,bis=0); [boite((3.4,.18,.05),(0,2.4+y*1.9,5.36),lueur,bis=0) for y in range(5)]
    lampe((0,6,5.2),(0,6,0),4,750,(1,.60,.25),7); lampe((0,4.5,2.6),(0,-6,1.4),2.6,650,(1,.58,.22))
    # la porte, sur sa charnière à gauche
    d=bpy.data.objects.new('v',None); d.location=(-3.1,-.35,H); d.rotation_euler=(0,0,rad(-52)); lien(d); q=bpy.data.objects.new('v',None); q.location=(3.1,0,0); q.rotation_euler=axe; lien(q,d)
    tour([(0,.62),(.55,.62),(.6,.58),(.6,.5),(1.5,.5),(1.55,.44),(1.55,.36),(2.35,.36),(2.42,.3),(2.95,.3),(3.02,.22),(3.02,0),(2.9,0),(2.9,-.3),(2.76,-.3),(2.76,-.62),(2.62,-.62),(2.62,-.95),(0,-.95)],acier,q)
    tour([(1.62,.365),(1.64,.40),(1.72,.40),(1.74,.365)],laiton,q); tour([(2.46,.305),(2.48,.335),(2.56,.335),(2.58,.305)],laiton,q)
    for i in range(24):
        a=2*math.pi*(i+.5)/24; e=bpy.data.objects.new('v',None); e.rotation_euler=(0,0,a); lien(e,q)
        tour([(0,.34),(.10,.34),(.115,.32),(.115,0)],chrome,e,n=32,p=(2.6,0,-.5),rot=(0,rad(90),0)); boite((.62,.1,.07),(2.02,0,.39),sombre,e,bis=.02); tour([(0,.09),(.05,.09),(.06,.07),(.06,0)],chrome,e,n=20,p=(2.78,0,.29))
    tour([(1.02,.95),(1.05,1.0),(1.1,1.02),(1.15,1.0),(1.18,.95),(1.15,.9),(1.1,.88),(1.05,.9),(1.02,.95)],laiton,q); tour([(0,1.08),(.2,1.08),(.26,1.02),(.26,.6)],laiton,q,n=64)
    for i in range(5): a=2*math.pi*i/5+.3; e=bpy.data.objects.new('v',None); e.rotation_euler=(0,0,a); lien(e,q); tour([(.045,.2),(.06,1.36),(.075,1.4),(.075,1.5),(0,1.54)],chrome,e,n=24,p=(0,0,.95),rot=(0,rad(90),0))
    for z in(-1.3,1.3): tour([(0,.45),(.2,.45),(.2,-.45),(0,-.45)],sombre,n=40,p=(-3.35,-.3,H+z))
    N,L,b=monde(); b.inputs[0].default_value=(.10,.22,.18,1); b.inputs[1].default_value=.10
    lampe((-6,-8,7),(-2.5,-1,2.6),4,520,(.55,1,.82)); lampe((7,-6,6.5),(1,0,3),3,260,(.62,.95,1)); lampe((-1,-11,1.5),(-1.5,0,2.5),5,120,(.8,1,.93))
    camera((.75,-12.6,1.75),(-.35,0,2.55),36,4,(-1.5,-2,2.7)); expo=.1
elif nom=='phare':
    # Un phare sur son rocher, après le coucher du soleil. 1 unité = 1 m.
    eau=mat('eau',(.002,.016,.022),0,.07); eau.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.33; mer(150,11,14,8,.85,eau,(-825,-300,0),5)
    roc=mat('roc',(.030,.031,.030),0,.62,bruit=.9,ech_b=1.3); blanc=mat('blanc',(.80,.79,.75),0,.5,bruit=.08,ech_b=3); vert=mat('vert',(.012,.15,.085),0,.4); fer=mat('fer',(.02,.03,.028),.7,.4); feu=mat('feu',(1,.8,.5),0,.4,emi=(1,.74,.38),force=90); fen=mat('fen',(1,.6,.2),0,.4,emi=(1,.55,.18),force=7)
    from mathutils import noise
    def relief(x,y): # hauteur du rocher
        d=math.hypot(x*.62,y*.9)/24; h=11*max(0,1-d**1.7)-2.6*d**2; p=Vector((x*.07,y*.07,1.7)); return h+5.2*(noise.fractal(p,.9,2.1,7,noise_basis='PERLIN_ORIGINAL'))*(.35+min(1,d*1.3))+1.5*abs(noise.noise(p*3.7))*min(1,d*2)
    n=360; e=110; V=[(e*(i/n-.5),e*(j/n-.5),0) for j in range(n+1) for i in range(n+1)]; V=[(x+1.2*noise.noise(Vector((x*.3,y*.3,4))),y+1.2*noise.noise(Vector((x*.3,y*.3,9))),min(relief(x,y),10.6+.25*noise.noise(Vector((x*.4,y*.4,0)))) if math.hypot(x,y)<7 else relief(x,y)) for x,y,_ in V]
    maille(V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)],roc)
    z0=9.6; r=lambda z:3.3-1.35*(z/27)**.8
    tour([(4.1,-2),(4.1,1),(3.9,1.2),(3.4,1.2)]+[(r(z),z) for z in range(1,28)],blanc,p=(0,0,z0)); 
    for a,c in((7,12),(17,22)): tour([(r(z)+.03,z) for z in range(a,c+1)],vert,p=(0,0,z0))
    tour([(1.9,26.6),(2.9,27.4),(3.0,27.5),(3.0,27.8),(0,27.8)],fer,p=(0,0,z0)); tour([(1.45,27.8),(1.45,28.7),(0,28.7)],blanc,p=(0,0,z0)); tour([(1.75,31.4),(1.85,31.5),(1.2,32.6),(.35,33.3),(.3,33.6),(.0,33.7)],vert,p=(0,0,z0)); boite((.08,.08,2),(0,0,z0+34.4),fer,bis=0)
    for i in range(12): a=2*math.pi*i/12; boite((.07,.07,2.8),(1.5*math.cos(a),1.5*math.sin(a),z0+30.1),fer,bis=0)
    for i in range(24): a=2*math.pi*i/24; boite((.05,.05,1.1),(2.9*math.cos(a),2.9*math.sin(a),z0+28.3),fer,bis=0)
    for h in(28.5,28.85): tour([(2.87,h-.03),(2.93,h-.03),(2.93,h+.03),(2.87,h+.03),(2.87,h-.03)],fer,p=(0,0,z0))
    tour([(0,29),(.55,29.2),(.75,30),(.55,30.8),(0,31)],feu,n=32,p=(0,0,z0)); point((0,0,z0+30),9000,(1,.72,.38),.7)
    for h,a in((4,-100),(10,-70),(15.5,-105),(21,-75)): boite((.7,.3,1.2),(r(h)*math.cos(rad(a)),r(h)*math.sin(rad(a)),z0+h),fen,rot=(0,0,rad(a+90)),bis=.05)
    # maison du gardien
    boite((8,5,3.6),(7.6,1.5,z0+1.4),blanc,bis=.08); maille([(3.3,-1.4,z0+3.2),(11.9,-1.4,z0+3.2),(11.9,4.4,z0+3.2),(3.3,4.4,z0+3.2),(3.3,1.5,z0+5.6),(11.9,1.5,z0+5.6)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5)],vert)
    for x in(5.6,7.6,9.6): boite((.9,.2,1.2),(x,-1.02,z0+1.7),fen,bis=.03)
    # faisceaux : cônes lumineux qui s'effacent avec la distance
    m=bpy.data.materials.new('rai'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; N.remove(N['Principled BSDF']); em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=(1,.76,.42,1); tr=N.new('ShaderNodeBsdfTransparent'); ad=N.new('ShaderNodeAddShader'); L.new(em.outputs[0],ad.inputs[0]); L.new(tr.outputs[0],ad.inputs[1]); L.new(ad.outputs[0],N['Material Output'].inputs[0])
    tc=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],s.inputs[0]); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5
    f=lambda o,a,c=None:maths(N,L,o,a,c); fac=f('POWER',f('SUBTRACT',1,lw.outputs['Facing']),4.5); L.new(f('MULTIPLY',f('MULTIPLY',f('EXPONENT',f('MULTIPLY',s.outputs[2],-.016)),fac),.34),em.inputs[1])
    for az in(-168,12): o=tour([(.7,1.2),(13,170)],m,p=(0,0,z0+30),rot=(0,rad(87.5),rad(az)),n=96); o.visible_shadow=False; o.visible_diffuse=False
    ciel([(.0,(.95,.36,.12)),(.03,(.80,.30,.16)),(.09,(.30,.20,.22)),(.2,(.045,.12,.16)),(.45,(.008,.035,.055)),(1,(.002,.010,.02))],.55,60)
    lampe((-60,-70,50),(0,0,12),40,52000,(.40,.68,.85)); lampe((70,-30,18),(0,0,8),30,30000,(1,.5,.24)); camera((-14,-92,7.5),(1.5,0,23),40); expo=.35
else:
    # Un processeur vu comme une ville de nuit. 1 unité = 1 mm environ.
    base=mat('base',(.006,.022,.016),.1,.32,bruit=.06,ech_b=8,vernis=.5); tour_m=[mat('t%d'%i,c,.5,.28,vernis=.4) for i,c in enumerate([(.010,.016,.014),(.018,.03,.026),(.006,.05,.034),(.03,.036,.034)])]; alu=mat('alu',(.55,.6,.58),1,.24)
    v1=mat('v1',(.1,1,.5),0,.4,emi=(.015,1,.30),force=3); v2=mat('v2',(.1,1,.6),0,.4,emi=(.01,.75,.33),force=1.3); am=mat('am',(1,.5,.1),0,.4,emi=(1,.36,.04),force=3.4); bl=mat('bl',(1,1,1),0,.4,emi=(.45,1,.72),force=4)
    boite((420,420,1),(0,0,-.5),base,bis=0)
    occ=set(); 
    def piste(pts,m,l):
        for (x1,y1),(x2,y2) in zip(pts,pts[1:]):
            d=math.hypot(x2-x1,y2-y1)
            if d>.01: boite((round(d+l*.6,2),l,.06),((x1+x2)/2,(y1+y2)/2,.04),m,rot=(0,0,math.atan2(y2-y1,x2-x1)),bis=0)
    voies=[]
    for cote in range(4): # faisceaux de pistes parallèles, avec coudes à 45°
        for g in range(7):
            b0=-13.5+g*4.3; pas=.62; n=rnd.choice([3,4,5]); dv=(g-3)*4.6 or 3; l1=3+(3-abs(g-3))*5; l2=12+abs(g-3)*3
            for k in range(n):
                t=b0+k*pas; pts=[(17,t),(17+l1+(k*pas*.41*(-1 if dv>0 else 1)),t)]; pts.append((pts[1][0]+abs(dv),t+dv)); pts+= [(pts[2][0]+l2,t+dv)]; pts.append((pts[3][0]+abs(dv)*.8,t+dv*1.8)); pts.append((150,t+dv*1.8))
                c,s=[(1,0),(0,1),(-1,0),(0,-1)][cote]; P=[(x*c-y*s,x*s+y*c) for x,y in pts]; m=rnd.choices([v2,v1,am,bl],[10,5,2,.6])[0]; piste(P,m,.16)
                for (x1,y1),(x2,y2) in zip(P,P[1:]):
                    for j in range(int(math.hypot(x2-x1,y2-y1)/1.2)+2): q=min(1,j*1.2/max(.1,math.hypot(x2-x1,y2-y1))); voies.append((x1+(x2-x1)*q,y1+(y2-y1)*q))
    gr={}
    for x,y in voies: gr.setdefault((int(x//4),int(y//4)),[]).append((x,y))
    libre=lambda x,y,r:all(math.hypot(a-x,b-y)>r for i in(-1,0,1) for j in(-1,0,1) for a,b in gr.get((int(x//4)+i,int(y//4)+j),[]))
    pos=[]
    for _ in range(9000): # immeubles : plus hauts près du centre, jamais sur une piste ni l'un dans l'autre
        x,y=rnd.uniform(-105,105),rnd.uniform(-60,125); d=max(abs(x),abs(y))
        if d<22: continue
        a,b=rnd.uniform(1.4,4),rnd.uniform(1.4,4); r=math.hypot(a,b)/2
        if y<-22 and abs(x)<16+abs(y)*.2: continue
        if any(math.hypot(x-u,y-v)<r+w+.25 for u,v,w in pos) or not libre(x,y,min(3.6,max(a,b)*.62)): continue
        pos.append((x,y,r)); h=rnd.uniform(.7,2.6)+max(0,7*rnd.random()**3*(1.3-d/110)); boite((a,b,h),(x,y,h/2),rnd.choice(tour_m),bis=.08)
        if rnd.random()<.75: # fenêtres éclairées sur la face visible
            for i in range(int(a/.42)):
                for k in range(int(h/.42)):
                    if rnd.random()<.33: boite((.16,.03,.12),(x-a/2+.3+i*.42,y-b/2-.012,.3+k*.42),rnd.choices([v2,bl,am],[5,2,3])[0],bis=0)
        if rnd.random()<.3: boite((a*.7,b*.7,.05),(x,y,h+.02),rnd.choices([alu,v2],[4,1])[0],bis=.01)
    # le processeur
    pc=mat('pc',(.012,.05,.034),.3,.3,vernis=.5); verre=mat('verre',(.006,.012,.010),.2,.06,vernis=1)
    boite((34,34,1.2),(0,0,.6),pc,bis=.2); boite((25,25,1.6),(0,0,2),alu,bis=.35); boite((21.5,21.5,.5),(0,0,2.75),verre,bis=.12)
    for cote in range(4):
        for i in range(30): t=-14.5+i; c,s=[(1,0),(0,1),(-1,0),(0,-1)][cote]; boite((2.2 if c else .42,.42 if c else 2.2,.12),(15.3*c-t*s,15.3*s+t*c,1.24),laiton if (laiton:=bpy.data.materials.get('laiton') or mat('laiton',(.9,.62,.25),1,.22)) else None,bis=.02)
    q=random.Random(3) # cœurs lumineux sous le verre : blocs réguliers
    for i in range(4):
        for j in range(4):
            x,y=-7.65+i*5.1,-7.65+j*5.1; boite((4.6,4.6,.05),(x,y,3.03),pc,bis=0)
            for t_,p_ in(((4.6,.09,.05),(0,2.25)),((4.6,.09,.05),(0,-2.25)),((.09,4.6,.05),(2.25,0)),((.09,4.6,.05),(-2.25,0))): boite(t_,(x+p_[0],y+p_[1],3.07),v1,bis=0)
            for a in range(7):
                for b in range(7):
                    if q.random()<.62: boite((.40,.40,.05),(x-1.74+a*.58,y-1.74+b*.58,3.07),q.choices([v2,v1,bl,am],[8,4,1.3,.8])[0],bis=0)
    point((0,0,9),900,(.2,1,.55),3); N,L,b=monde(); b.inputs[0].default_value=(.02,.10,.085,1); b.inputs[1].default_value=.22
    lampe((-50,60,50),(0,0,0),40,26000,(.35,.8,1)); lampe((60,70,30),(0,10,0),30,15000,(1,.55,.25)); camera((-9,-55,29),(0,6,.5),40,.35,(0,-4,3)); expo=.25

r=S.render; r.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=ech; c.use_adaptive_sampling=True; c.adaptive_threshold=.015; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.transparent_max_bounces=8; c.sample_clamp_indirect=5
r.threads_mode='FIXED'; r.threads=int(os.environ.get('FILS','9')); r.resolution_x=larg; r.resolution_y=round(larg/1.6); S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=expo
r.image_settings.file_format='PNG'; r.filepath=sortie; bpy.ops.render.render(write_still=True)
import resource; print('pic', resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024, 'Mo')
