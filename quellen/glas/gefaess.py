import bpy,bmesh,math,sys,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
art,RX,RY,SAM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])   # leer | voll | halb
NACHT=len(sys.argv)>5 and sys.argv[5]=='nacht'; HIER=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=SAM; c.use_denoising=True; c.max_bounces=28; c.transmission_bounces=24; c.transparent_max_bounces=24; c.glossy_bounces=8; c.adaptive_threshold=.015; c.caustics_reflective=False; c.caustics_refractive=False
sc.render.resolution_x=RX; sc.render.resolution_y=RY; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.render.image_settings.file_format='PNG'
def lin(h): h=h.lstrip('#'); return [((x/255)/12.92 if x/255<=.04045 else ((x/255+.055)/1.055)**2.4) for x in (int(h[i:i+2],16) for i in (0,2,4))]
def mat(n,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): p.inputs[a.replace('_',' ')].default_value=v
    return m
def dreh(name,prof,m,seg=160,glatt=True):
    v,r=[],[]
    for a,z in prof:
        if a==0: r.append([len(v)]); v.append((0,0,z))
        else: r.append(list(range(len(v),len(v)+seg))); v+=[(a*math.cos(2*math.pi*k/seg),a*math.sin(2*math.pi*k/seg),z) for k in range(seg)]
    f=[]
    for u,o in zip(r,r[1:]):
        for k in range(seg):
            j=(k+1)%seg
            if len(u)==1: f.append((u[0],o[j],o[k]))
            elif len(o)==1: f.append((u[k],u[j],o[0]))
            else: f.append((u[k],u[j],o[j],o[k]))
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.materials.append(m)
    if glatt: me.shade_smooth()
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return o
def bogen(cx,cz,r,a0,a1,n=10): return [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)),cz+r*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
R,W,B,H=1.0,.075,.34,4.6      # Außenradius, Wand, Boden, Höhe über dem Innenboden
glas=mat('glas',Base_Color=(1,1,1,1),Roughness=0,Transmission_Weight=1,IOR=1.47)
nt=glas.node_tree; va=nt.nodes.new('ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value=(.72,.9,.88,1); va.inputs['Density'].default_value=.35; nt.links.new(va.outputs[0],nt.nodes['Material Output'].inputs['Volume'])
top=B+H
aussen=[(0,0)]+[(R*.9,0)]+bogen(R-.09,.09,.09,-90,0,8)+[(R,B+.2),(R,top-.25)]+[(R+.012,top-.12)]+bogen(R-W/2+.03,top,W/2+.012,-10,190,14)
innen=[(R-W,top-.14),(R-W,B+.22)]+bogen(R-W-.2,B+.2,.2,0,-90,10)+[(0,B)]
dreh('gefaess',aussen+innen,glas)
# Wasser: überlappt die Wand minimal, damit keine Luftschicht entsteht
q={'leer':None,'voll':1.0,'halb':.5}[art]
VOLL=4.2                       # Höhe für 20 Liter
if q:
    w=mat('wasser',Base_Color=(1,1,1,1),Roughness=0,Transmission_Weight=1,IOR=1.333); nt=w.node_tree
    va=nt.nodes.new('ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value=(.02,.47,.66,1); va.inputs['Density'].default_value=.75 if NACHT else 1.35; nt.links.new(va.outputs[0],nt.nodes['Material Output'].inputs['Volume'])
    if NACHT:  # nachts leuchtet das Wasser schwach von innen
        em=nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value=(.05,.55,.75,1); em.inputs['Strength'].default_value=.2; ad=nt.nodes.new('ShaderNodeAddShader'); nt.links.new(va.outputs[0],ad.inputs[0]); nt.links.new(em.outputs[0],ad.inputs[1]); nt.links.new(ad.outputs[0],nt.nodes['Material Output'].inputs['Volume'])
    z=B+VOLL*q; e=.004
    dreh('wasser',[(0,B-e),(R-W-.2,B-e)]+bogen(R-W-.2,B+.2,.2+e,-90,0,10)+[(R-W+e,B+.22),(R-W+e,B+.26),(R-W+e,z-.06),(R-W+e,z-.02),(R-W+e,z+.03),(R-W+e-.002,z+.036),(R-W-.012,z+.018),(R-W-.03,z+.006),(R-W-.06,z),(R-W-.1,z),(R-W-.14,z),(0,z)],w)
# Messing: Hahn oben, Ablass unten
ms=mat('messing',Base_Color=(*lin('#C9974A'),1),Metallic=1,Roughness=.22)
def rohr(p,r,m):
    k=bpy.data.curves.new('r','CURVE'); k.dimensions='3D'; k.bevel_depth=r; k.bevel_resolution=10; k.use_fill_caps=True; s=k.splines.new('BEZIER'); s.bezier_points.add(len(p)-1)
    for b,x in zip(s.bezier_points,p): b.co=x; b.handle_left_type=b.handle_right_type='AUTO'
    k.materials.append(m); o=bpy.data.objects.new('r',k); sc.collection.objects.link(o); return o
def zyl(r,h,loc,m,rot=(0,0,0),bev=.02):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=96); o=bpy.context.object; o.data.materials.append(m); o.data.shade_smooth(); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; return o
HT=top+1.02
rohr([(3.4,0,HT),(1.2,0,HT),(.35,0,HT-.02),(.03,0,HT-.28),(0,0,HT-.55)],.12,ms); zyl(.165,.16,(0,0,HT-.52),ms); zyl(.2,.3,(1.25,0,HT),ms,(0,math.pi/2,0)); zyl(.055,.42,(1.25,0,HT+.3),ms); zyl(.05,.62,(1.25,0,HT+.52),ms,(0,math.pi/2,0),.045)
# Sockel und Ablass
stein=mat('stein',Base_Color=(*lin('#8E2436'),1),Roughness=.38); stein.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.3
zyl(1.42,.42,(0,0,-.215),stein,bev=.05)
rohr([(.9,-.02,B*.5),(1.5,-.02,B*.5),(1.83,-.02,B*.5-.02),(1.93,-.02,B*.5-.22)],.085,ms); zyl(.125,.13,(1.94,-.02,B*.5-.26),ms); zyl(.15,.2,(1.2,-.02,B*.5),ms,(0,math.pi/2,0)); 
dunkel=mat('dunkel',Base_Color=(.01,.012,.015,1),Roughness=.3)
zyl(.25,.02,(1.93,-.02,-.415),dunkel,bev=.004); bpy.ops.mesh.primitive_torus_add(major_radius=.27,minor_radius=.035,location=(1.93,-.02,-.41),major_segments=80,minor_segments=16); bpy.context.object.data.materials.append(ms); bpy.context.object.data.shade_smooth()
# Raum: nahtloser warmer Hintergrund
wand=mat('wand',Base_Color=(*lin('#E9CDA9'),1),Roughness=.95)
# Schale hinter dem Gefäß, 250 Grad um die Achse, selbst leicht leuchtend, damit das Wasser überall Helles bricht
nt=wand.node_tree; pb=nt.nodes['Principled BSDF']; geo=nt.nodes.new('ShaderNodeNewGeometry'); xyz=nt.nodes.new('ShaderNodeSeparateXYZ'); mr=nt.nodes.new('ShaderNodeMapRange'); ra=nt.nodes.new('ShaderNodeValToRGB')
mr.inputs[1].default_value=-.5; mr.inputs[2].default_value=8; ra.color_ramp.elements[0].color=(*lin('#1B3441' if NACHT else '#F1E9DB'),1); ra.color_ramp.elements[1].color=(*lin('#0E1F2A' if NACHT else '#D3BFA3'),1)
nt.links.new(geo.outputs['Position'],xyz.inputs[0]); nt.links.new(xyz.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],ra.inputs[0]); nt.links.new(ra.outputs[0],pb.inputs['Base Color']); nt.links.new(ra.outputs[0],pb.inputs['Emission Color']); pb.inputs['Emission Strength'].default_value=.62 if NACHT else .34
prof=[(0,-.42),(5,-.42)]+[(5+3*math.sin(a),-.42+3*(1-math.cos(a))) for a in [math.pi/2*k/14 for k in range(1,15)]]+[(8,14)]
v=[]; f=[]; N=100
for k in range(N+1):
    a=math.radians(-55+290*k/N)
    for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
m=len(prof)
for k in range(N):
    for q_ in range(m-1): f.append((k*m+q_,(k+1)*m+q_,(k+1)*m+q_+1,k*m+q_+1))
me=bpy.data.meshes.new('w'); me.from_pydata(v,[],f); me.materials.append(wand); me.shade_smooth(); o=bpy.data.objects.new('w',me); sc.collection.objects.link(o)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.425)); bpy.context.object.data.materials.append(wand)
flagge=mat('flagge',Base_Color=(*lin('#BFE3EE' if NACHT else '#4A3426'),1),Roughness=1)
if NACHT: flagge.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(*lin('#BFE3EE'),1); flagge.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.55
for x in (-3.3,3.3):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,.4,3.2),rotation=(0,math.pi/2,0)); o=bpy.context.object; o.scale=(8,3.2,1); o.data.materials.append(flagge)
def licht(loc,ziel,sx,sy,e,col):
    if NACHT: e*=.42
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(loc)-Vector(ziel)).to_track_quat('Z','Y').to_euler(); return o
licht((-6.5,-3.5,5.5),(0,0,2.4),2.2,5.5,620,(1,.95,.87)); licht((6,-2,4.5),(0,0,2.3),1.0,5,170,(.86,.93,1)); a=licht((0,2.6,8.5),(0,7,2.6),7,2,520,(1,.86,.68)); licht((0,-7,9),(0,0,1),6,3,190,(1,.97,.92))
W0=bpy.data.worlds.new('w'); sc.world=W0; W0.use_nodes=True; W0.node_tree.nodes['Background'].inputs[0].default_value=(.12,.24,.33,1) if NACHT else (.95,.86,.76,1); W0.node_tree.nodes['Background'].inputs[1].default_value=.5 if NACHT else .55
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; HOCH=7.35; cam.ortho_scale=HOCH if RY>=RX else HOCH*RX/RY; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); d=Vector((0,-1,math.tan(math.radians(9)))).normalized(); co.location=Vector((.22,0,2.62))+d*16; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); sc.camera=co; bpy.context.view_layer.update()
P=lambda *x:[round(world_to_camera_view(sc,co,Vector(x)).x,5),round(1-world_to_camera_view(sc,co,Vector(x)).y,5)]
json.dump({'null':P(0,0,B),'voll':P(0,0,B+VOLL),'links':P(-R+W,0,B),'rechts':P(R-W,0,B),'vorn':P(0,-R+W,B),'hahn':P(0,0,HT-.6),'ablass':P(1.94,-.02,B*.5-.33),'gully':P(1.94,-.02,-.4),'rand':P(0,0,top),'aussen':P(R,0,B)},open(HIER+'punkte.json','w'))
sc.render.filepath=HIER+art+('_nacht' if NACHT else '')+'.png'; bpy.ops.render.render(write_still=True)
