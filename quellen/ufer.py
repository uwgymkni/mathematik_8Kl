import sys; sys.path.insert(0,'.')
from lib import *
import json
from bpy_extras.object_utils import world_to_camera_view
art=sys.argv[1]; RX,RY=int(sys.argv[2]),int(sys.argv[3]); sam=int(sys.argv[4]); hell=art=='hell'
reset()
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=sam; sc.cycles.use_denoising=True; sc.cycles.adaptive_threshold=.03; sc.cycles.max_bounces=5
sc.cycles.caustics_reflective=False; sc.cycles.caustics_refractive=False
sc.render.resolution_x=RX; sc.render.resolution_y=RY; sc.render.image_settings.file_format='PNG'; sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception: pass
# Wasser
wa=mat('wasser','#0B2236',.07,spec=.6); nt=wa.node_tree; b=nt.nodes['Principled BSDF']; nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3.2; nz.inputs['Detail'].default_value=3; mp=nt.nodes.new('ShaderNodeMapping'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Scale'].default_value=(1,2.6,1)
bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.16; bu.inputs['Distance'].default_value=.05
nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],nz.inputs['Vector']); nt.links.new(nz.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
me=bpy.data.meshes.new('w'); bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=40); bm.to_mesh(me); bm.free(); obj(me,'w',wa,(0,0,0))
ufer=mat('ufer','#101D2B',.8); ufer2=mat('ufer2','#16263A',.75)
stein=mat('stein','#F3E9D2',.45,emit=.18) if hell else mat('stein','#3A4F64',.55)
rand=mat('rand','#FFB84A',.4,emit=4.5) if hell else mat('rand','#2B3C4E',.6)
# Ufer vorne: breite Stufe
prism([(-9,-7),(9,-7),(9,-3.15),(3.4,-3.0),(0,-2.75),(-3.4,-3.0),(-9,-3.15)],.32,(0,0,-.02),ufer,.06)
prism([(-9,-7),(9,-7),(9,-3.75),(2.6,-3.55),(0,-3.4),(-2.6,-3.55),(-9,-3.75)],.2,(0,0,.3),ufer2,.05)
# Ufer hinten
prism([(-9,9),(9,9),(9,4.5),(3.6,4.15),(0,3.95),(-3.6,4.15),(-9,4.5)],.3,(0,0,-.02),ufer,.06)
# Glocke aus Streifen
el=mat('streif','#F5EEDD',.4,emit=.12) if hell else mat('streif','#3E556C',.5); og=mat('streifm','#F2A33A',.35,emit=.9) if hell else mat('streifm','#4A6480',.5)
n=23; w=.3; H=3.3; sg=1.18
for i in range(n):
    x=(i-(n-1)/2)*w; h=H*math.exp(-x*x/(2*sg*sg))+.05
    box(w*.9,.42,h,(x,4.75,.27),og if abs(x)<=sg+.05 else el,.02)
P=[(x/20*w*(n+1)/2/1.0, 4.5, .27+H*math.exp(-(x/20*w*(n+1)/2)**2/(2*sg*sg))+.09) for x in range(-20,21)]
tube(P,.045,mat('kurve','#5BC4E8',.3,emit=5 if hell else 1.6))
pos={}
# Weg Integral: sieben Streifen-Steine, einer je Station
import numpy as np
yy=[-2.1,-1.05,.05,1.15,2.15,3.05]; xx=[-2.35,-2.85,-2.95,-2.65,-2.1,-1.35]; ko=np.polyfit(yy,xx,3)
for i in range(7):
    y=-2.28+i*.895; x=float(np.polyval(ko,y)); h=.16+.048*i; a=-9+i*5.4; o=box(1.2,.6,h,(x,y,-.02),stein,.045,rot=(0,0,math.radians(-a)))
    box(1.24,.64,.05,(x,y,-.015),rand,.02,rot=(0,0,math.radians(-a))); pos['i%d'%(i+1)]=(x,y,h)
# Weg Normalverteilung: fünf Würfelsteine, einer je Station
for i,(x,y) in enumerate([(2.4,-2.1),(2.92,-.85),(2.98,.5),(2.6,1.8),(1.85,2.95)]):
    a=[12,-10,18,-6,14][i]; o=box(.86,.86,.9,(x,y,-.52),stein,.15,rot=(0,0,math.radians(a)),seg=6)
    cyl(.61,.04,(x,y,-.012),rand,seg=48); pos['z%d'%(i+1)]=(x,y,.38)
# Würfel
s=1.5; rot=mat('wrot','#C8141E',.14,coat=1,spec=.6); wt=mat('auge','#FFFFFF',.35)
M=Matrix.Translation((0,-4.15,.5+s/2))@Matrix.Rotation(math.radians(27),4,'Z')
o=box(s,s,s,(0,0,0),rot,.2,seg=8); o.data.transform(Matrix.Translation((0,0,-s/2))); o.matrix_world=M; a=.37
PIP={1:[(0,0)],2:[(-a,-a),(a,a)],3:[(-a,-a),(0,0),(a,a)],5:[(-a,-a),(a,-a),(-a,a),(a,a),(0,0)],6:[(-a,-a),(a,-a),(-a,0),(a,0),(-a,a),(a,a)]}
def auge(face,num):
    for u,v in PIP[num]:
        p={'z':(u,v,s/2),'x':(s/2,u,v),'y':(u,-s/2,v)}[face]; q={'z':(1,1,.12),'x':(.12,1,1),'y':(1,.12,1)}[face]
        b=ball(.135,(0,0,0),wt,24); b.matrix_world=M@Matrix.Translation(p)@Matrix.Diagonal((*q,1))
auge('z',1); auge('x',3); auge('y',2)
pos['g']=(0,4.5,.27+H*.45); pos['gl']=(-w*n/2,4.5,.27); pos['gr']=(w*n/2,4.5,.27); pos['gt']=(0,4.5,.27+H); pos['w']=(0,-4.15,1.2)
cam=bpy.data.cameras.new('c'); cam.lens=62; co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co)
tgt=Vector((0,.5,.55)); d=Vector((0,-1,.92)).normalized(); co.location=tgt+d*21.4; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); sc.camera=co
def area(loc,size,e,col,tg=(0,0,.4)):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(loc)-Vector(tg)).to_track_quat('Z','Y').to_euler()
area((-7,-6,11),4,1500,(.80,.89,1)); area((10,-3,9),5,700,(.62,.78,1)); area((3.5,-9,6),2,520,(1,.82,.62),(0,-4,.8)); area((0,12,6),6,500,(.5,.7,1),(0,4,1))
W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.05,.10,.18,1); W.node_tree.nodes['Background'].inputs[1].default_value=.7
bpy.context.view_layer.update()
json.dump({k:[round(world_to_camera_view(sc,co,Vector(v)).x*100,2),round(100-world_to_camera_view(sc,co,Vector(v)).y*100,2)] for k,v in pos.items()},open('ufer.json','w'))
render(f'/home/claude/portal/welt/ufer_{art}.png')
