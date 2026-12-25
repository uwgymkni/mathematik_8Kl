import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, noise
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c]+[1]
_m={}
def mat(name,col,rough=.6,metal=0,emit=0,coat=0,spec=.4,trans=0,sss=0):
    if name in _m:
        try:
            _m[name].name; return _m[name]
        except ReferenceError: pass
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; c=srgb(col)
    b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Transmission Weight'].default_value=trans
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.1,.05,.03)
    if emit: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emit
    _m[name]=m; return m
def obj(me,name='o',m=None,loc=(0,0,0),rot=(0,0,0),smooth=None):
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    if m: 
        for x in (m if isinstance(m,list) else [m]): me.materials.append(x)
    if smooth is not None:
        for p in me.polygons: p.use_smooth=smooth
    return o
def bevel(o,w,seg=3,ang=math.radians(40)):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=ang; b.harden_normals=False
    for p in o.data.polygons: p.use_smooth=True
    return o
def box(sx,sy,sz,loc,m,bev=.02,rot=(0,0,0),seg=3):
    """loc = Mitte der Unterseite"""
    me=bpy.data.meshes.new('box'); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts); bmesh.ops.translate(bm,vec=(0,0,sz/2),verts=bm.verts); bm.to_mesh(me); bm.free()
    o=obj(me,'box',m,loc,rot)
    if bev: bevel(o,bev,seg)
    return o
def cyl(r,h,loc,m,r2=None,seg=40,rot=(0,0,0),bev=0,smooth=True):
    me=bpy.data.meshes.new('cyl'); bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    bmesh.ops.translate(bm,vec=(0,0,h/2),verts=bm.verts); bm.to_mesh(me); bm.free()
    o=obj(me,'cyl',m,loc,rot)
    if smooth:
        bevel(o,bev or .004,2)
    return o
def ball(r,loc,m,seg=32,scale=(1,1,1),rot=(0,0,0)):
    me=bpy.data.meshes.new('ball'); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r); bm.to_mesh(me); bm.free()
    o=obj(me,'ball',m,loc,rot,True); o.scale=scale; return o
def tube(pts,r,m,cyclic=False,res=8,smooth=True,flat=None):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=res; cu.use_fill_caps=True
    s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_cyclic_u=cyclic; s.use_smooth=smooth
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); cu.materials.append(m); 
    if flat: o.scale=(1,1,flat)
    return o
def rund(pts,rad,n=8):
    """Ecken eines Linienzugs runden"""
    P=[Vector(p) for p in pts]; out=[P[0]]
    for a,b,c in zip(P,P[1:],P[2:]):
        u=(a-b); v=(c-b); r=min(rad,u.length/2,v.length/2); u.normalize(); v.normalize(); s=b+u*r; e=b+v*r
        for i in range(n+1):
            t=i/n; out.append(s*(1-t)**2+b*2*t*(1-t)+e*t*t)
    out.append(P[-1]); return [tuple(p) for p in out]
def prism(poly,h,loc,m,bev=.02,rot=(0,0,0)):
    """Grundriss als Punktliste (x,y), nach oben gezogen"""
    me=bpy.data.meshes.new('p'); bm=bmesh.new(); vs=[bm.verts.new((x,y,0)) for x,y in poly]; f=bm.faces.new(vs)
    r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,h),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=obj(me,'p',m,loc,rot)
    if bev: bevel(o,bev,2)
    return o
S=4.0
def rrect(s,r,n=10):
    pts=[]
    for cx,cy,a0 in ((s/2-r,s/2-r,0),(-s/2+r,s/2-r,90),(-s/2+r,-s/2+r,180),(s/2-r,-s/2+r,270)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return pts
def platte(top,mitte,unten,t1=.16,t2=.42,t3=.1):
    """Oberkante liegt bei z=0"""
    prism(rrect(S,.34),t1,(0,0,-t1),top,.045)
    prism(rrect(S-.05,.32),t2,(0,0,-t1-t2-.012),mitte,.03)
    prism(rrect(S-.3,.28),t3,(0,0,-t1-t2-t3-.02),unten,.03)
def szene(res=900,samples=96,warm=1.0):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.cycles.use_denoising=True
    sc.cycles.adaptive_threshold=.02; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=False; sc.cycles.caustics_refractive=False
    sc.render.film_transparent=True; sc.render.resolution_x=res; sc.render.resolution_y=res; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    sc.view_settings.view_transform='AgX'
    try: sc.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=7.3; co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co)
    d=Vector((1,-1,.82)).normalized(); tgt=Vector((0,0,.72)); co.location=tgt+d*20; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); sc.camera=co
    def area(loc,size,e,col,tgt=(0,0,.4)):
        l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc
        o.rotation_euler=(Vector(loc)-Vector(tgt)).to_track_quat('Z','Y').to_euler(); return o
    # Hauptlicht von links vorne oben, Kante von hinten
    area((-4.2,-5.6,10.5),3.2,1750,(1,.94,.86)); area((7,3,5),5,420,(.78,.88,1)); area((-4,8,6),4,520,(1,.9,.78))
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    me=bpy.data.meshes.new('b'); bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=30); bm.to_mesh(me); bm.free()
    g=obj(me,'boden',mat('boden','#808080',1),(0,0,-.72)); g.is_shadow_catcher=True
def render(path): bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
def gips():
    m=mat('gips','#ECE9E4',.85,sss=0,spec=.2); bpy.context.view_layer.material_override=m
    for l in bpy.data.materials: pass
