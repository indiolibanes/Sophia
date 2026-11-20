
import bpy, math, random, re, numpy as np
from pathlib import Path
OUTPUT = Path(__file__).resolve().parent
from mathutils import Vector

def turned(name,profile,center=(0,0,0),axis=(0,0,1),closed=True,corner_radius=0):
 vs=[];fs=[];N=96
 for r,z in profile:
  for i in range(N):
   a=math.tau*i/N;vs.append((center[0]+r*math.cos(a),center[1]+r*math.sin(a),center[2]+z))
 for j in range(len(profile)):
  nj=(j+1)%len(profile)
  for i in range(N):fs.append((j*N+i,j*N+(i+1)%N,nj*N+(i+1)%N,nj*N+i))
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update()
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
 return o

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
random.seed(22)
def mat(name,c,metal=0.0,rough=.35,emit=0):
 m=bpy.data.materials.new(name); m.diffuse_color=(*c,1); m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*c,1); p.inputs['Metallic'].default_value=metal; p.inputs['Roughness'].default_value=rough
 if emit: p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=emit
 return m
navy=mat('Midnight enamel',(0.018,.026,.085),.45,.26)
gold=mat('Champagne gold',(.72,.48,.16),.75,.26)
ivory=mat('Warm porcelain enamel',(.87,.88,.79),.25,.3)
teal=mat('Electric mint',(.04,.85,.65),.25,.28)
purple=mat('Ultraviolet paint',(.5,.07,.8),.25,.28)
blue=mat('Engine ion blue',(.04,.45,.95),.4,.25,1.2)
black=mat('Engine graphite',(.018,.021,.031),.6,.35)
# Entire cylindrical UV atlas: seamless diagonal graffiti, orbital scribbles,
# gold constellations, stencils, solar and lunar eclipses on opposite sides.
W=2048; H=2048
U,V=np.meshgrid(np.arange(W,dtype=np.float32)/W,np.arange(H,dtype=np.float32)/H)
A=np.ones((H,W,4),dtype=np.float32)
A[:,:,:3]=(.91,.92,.85)
def paint(mask,color): A[mask,:3]=color
C={'navy':(.025,.035,.11),'cyan':(.04,.82,.75),'lime':(.66,.94,.18),'pink':(.81,.17,.74),'violet':(.38,.18,.75),'gold':(.92,.69,.28),'white':(.97,.97,.9)}
def circle(x,y,r,col,ratio=1):
 dx=(U-x+.5)%1-.5; dy=(V-y)*ratio
 paint(dx*dx+dy*dy<r*r,col)
def line(x1,y1,x2,y2,width,col):
 dx=x2-x1;dy=y2-y1
 t=np.clip(((U-x1)*dx+(V-y1)*dy)/(dx*dx+dy*dy+1e-10),0,1)
 paint((U-x1-t*dx)**2+(V-y1-t*dy)**2<width**2,col)
def star(x,y,r,col):
 dx=np.abs((U-x+.5)%1-.5);dy=np.abs(V-y)
 paint((dx/r+dy/(r*1.8)<1),col)
# Fully wrapped dark rear lower body.
paint(V<.17,C['navy'])
# Interlocking, slanted paint swathes continue across the seam.
T=(U*2.0-V*.92)%1
paint((T<.27)&(V>.13)&(V<.94),C['navy'])
paint((T>.20)&(T<.37)&(V>.17),C['cyan'])
paint((T>.34)&(T<.375),C['lime'])
paint((T>.39)&(T<.405),C['pink'])
paint((T>.41)&(T<.43)&(V<.91),C['violet'])
paint(((U*3+V*.7)%1<.014)&(V>.19)&(V<.9),C['gold'])
# Sweeping spray-marker loops and broken accent strokes.
for k in range(8):
 x=.03+k*.143; y=.24+(k%3)*.19
 for j in range(14):
  a=j*.21; b=(j+1)*.21
  line(x+.055*math.cos(a),y+.09*math.sin(a),x+.055*math.cos(b),y+.09*math.sin(b),.0023,C['pink'] if k%2 else C['cyan'])
for k in range(60):
 x=random.random();y=random.uniform(.18,.96);r=random.uniform(.0009,.004)
 circle(x,y,r,C['white'] if k%3 else C['pink'])
# Offset halftone dot clusters, like printed street-art stickers.
for cx,cy in [(.06,.47),(.45,.72),(.95,.32),(.55,.22)]:
 for j in range(6):
  for i in range(6):
   circle(cx+i*.007,cy+j*.008,.0015,C['navy'])
# Constellation chains in all quadrants.
for offset in [0,.25,.5,.75]:
 pts=[(offset+.018,.80),(offset+.048,.84),(offset+.084,.82),(offset+.12,.88)]
 for a,b in zip(pts,pts[1:]): line(*a,*b,.0008,C['gold'])
 for x,y in pts: star(x,y,.004,C['gold'])
# Distinct eclipse murals. Atlas width is circumference; aspect correct for physical surface.
for cx,solar in [(.75,True),(.25,False)]:
 cy=.535; rx=.105; ry=.182
 dx=((U-cx+.5)%1-.5)/rx; dy=(V-cy)/ry; R=np.sqrt(dx*dx+dy*dy); ang=np.arctan2(dy,dx)
 # matte navy irregular spray halo surrounding each mural
 paint(R<1.30+.025*np.sin(19*ang),C['navy'])
 paint((R>1.24)&(R<1.28),C['pink'] if solar else C['cyan'])
 if solar:
  corona=1.04+.07*np.sin(15*ang)+.04*np.sin(31*ang)
  paint(R<corona,(1.0,.71,.20))
  paint(R<.965,(1.0,.9,.58))
  paint(R<.88,(.018,.022,.065))
  # bright diamond ring
  star(cx+rx*.76,cy+ry*.48,.015,C['white'])
  for k in range(12):
   a=k*math.tau/12
   line(cx+rx*1.07*math.cos(a),cy+ry*1.07*math.sin(a),cx+rx*1.17*math.cos(a),cy+ry*1.17*math.sin(a),.0016,C['gold'])
 else:
  paint(R<1.04,(.79,.84,.95))
  paint(R<.96,(.69,.19,.17))
  # umbral shadow cast on copper-red moon, craters visible
  lum=np.clip(.5+.30*dx-.12*dy,.1,.85)
  mm=R<.94
  rgb=np.stack([.45+.38*lum,.08+.24*lum,.10+.16*lum],axis=-1)
  A[mm,:3]=rgb[mm]
  for ox,oy,rr in [(-.42,.27,.14),(.25,.4,.12),(.38,-.28,.22),(-.25,-.52,.11),(-.1,.05,.24)]:
   crater=(dx-ox)**2+(dy-oy)**2<rr*rr
   paint(crater,(.44,.13,.14))
  # thin pale moon limb plus partial curved eclipse track
  paint((R>.94)&(R<.99)&(dx<-.30),(.98,.77,.59))
 # small surrounding celestials and off-axis painterly slashes
 star(cx-.115,cy+.2,.012,C['gold'])
 star(cx+.12,cy-.13,.008,C['white'])
 line(cx-.125,cy-.20,cx+.06,cy-.23,.004,C['cyan'])
 line(cx-.10,cy-.22,cx+.08,cy-.25,.0018,C['pink'])
img=bpy.data.images.new('Sophia 360 celestial graffiti - solar and blood moon',width=W,height=H,alpha=True)
img.pixels.foreach_set(A.ravel()); img.pack()
wrap=mat('Graffiti enamel / seamless 360 atlas',(.8,.8,.8),.06,.48)
p=wrap.node_tree.nodes.get('Principled BSDF'); tex=wrap.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img
wrap.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
# Fair curved rocket silhouette, built as an editable surface of revolution.
profile=[(.72,.68),(.87,.82),(.97,1.12),(1.00,1.65),(.99,2.2),(.94,2.8),(.83,3.35),(.66,3.83),(.46,4.21),(.23,4.54),(.015,4.78)]
# Catmull-Rom interpolation per adjacent segment; radius,z.
samples=[]
for j in range(len(profile)-1):
 p0=np.array(profile[max(0,j-1)]);p1=np.array(profile[j]);p2=np.array(profile[j+1]);p3=np.array(profile[min(len(profile)-1,j+2)])
 for t in np.linspace(0,1,8,endpoint=False):
  q=.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)
  samples.append(tuple(q))
samples.append(profile[-1]);N=128;vs=[];fs=[]
for r,z in samples:
 for i in range(N+1):
  a=math.tau*i/N;vs.append((r*math.cos(a),r*math.sin(a),z))
for j in range(len(samples)-1):
 for i in range(N):
  a=j*(N+1)+i;fs.append((a,a+1,a+N+2,a+N+1))
mesh=bpy.data.meshes.new('Fair ogive fuselage UV surface');mesh.from_pydata(vs,[],fs);mesh.update()
body=bpy.data.objects.new('Fuselage | full-wrap celestial graffiti',mesh);bpy.context.collection.objects.link(body);mesh.materials.append(wrap);body['blendstra_id']='sophia_rocket_fuselage'
uv=mesh.uv_layers.new(name='360 degree graffiti atlas')
for f in mesh.polygons:
 f.use_smooth=True
 for li in f.loop_indices:
  vi=mesh.loops[li].vertex_index;j=vi//(N+1);i=vi%(N+1)
  uv.data[li].uv=(i/N,(samples[j][1]-.68)/4.10)
def assign(o,m,id):
 o.data.materials.append(m);o['blendstra_id']=re.sub('[^a-z0-9_]+','_',id.lower().replace('-','minus'))
 for f in o.data.polygons:f.use_smooth=True
 return o
def turn(name,prof,ma,id,center=(0,0,0),axis=(0,0,1)):
 o=turned(name,prof,center=center,axis=axis,closed=True,corner_radius=.008)
 return assign(o,ma,id)
turn('Base structural collar',[(.68,.61),(.79,.61),(.83,.66),(.83,.73),(.76,.77),(.68,.74)],navy,'base_collar')
turn('Gold collar inlay',[(.817,.66),(.84,.66),(.84,.694),(.817,.694)],gold,'collar_gold')
turn('Bell nozzle',[(.37,.70),(.39,.58),(.43,.43),(.55,.22),(.57,.15),(.52,.12),(.49,.20),(.35,.50),(.32,.64)],black,'nozzle')
turn('Exhaust lip',[(.52,.12),(.59,.12),(.59,.18),(.55,.21)],gold,'exhaust_lip')
turn('Ion core',[(.03,.39),(.33,.39),(.35,.42),(.03,.42)],blue,'ion_core')
# Four swept stabilizers with real thickness, sculpted polygon outlines and graffiti on BOTH faces.
outline=[(.72,1.72),(.98,1.62),(1.28,1.34),(1.57,.72),(1.58,.22),(1.36,.16),(1.18,.45),(.83,.72)]
def make_fin(k):
 a=math.tau*k/4+math.pi/4
 vertices=[]
 for s in [-1,1]:
  for r,z in outline:vertices.append((r*math.cos(a)-s*.085*math.sin(a),r*math.sin(a)+s*.085*math.cos(a),z))
 L=len(outline);faces=[tuple(reversed(range(L))),tuple(range(L,2*L))]
 for j in range(L):faces.append((j,(j+1)%L,(j+1)%L+L,j+L))
 me=bpy.data.meshes.new('Swept fin profile');me.from_pydata(vertices,[],faces);me.update()
 o=bpy.data.objects.new('Swept graffiti stabilizer '+str(k+1),me);bpy.context.collection.objects.link(o)
 o['blendstra_id']='stabilizer_'+str(k+1);me.materials.append(wrap);me.materials.append(gold)
 uv=me.uv_layers.new(name='Continuation graffiti')
 for f in me.polygons:
  f.material_index=0 if f.index<2 else 1
  for li in f.loop_indices:
   vi=me.loops[li].vertex_index%L;r,z=outline[vi]
   uv.data[li].uv=((k*.25+.035+(r-.7)*.2)%1,(z-.68)/4.1+.18)
 bevel=o.modifiers.new('Machined rounded edge','BEVEL');bevel.width=.035;bevel.segments=3
 o.modifiers.new('Weighted panel normals','WEIGHTED_NORMAL')
for k in range(4):make_fin(k)
# Slim gold seams follow the ogive and connect the color fields.
def path(name,pts,r,ma):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=2;c.bevel_depth=r;c.bevel_resolution=3
 sp=c.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,co in zip(sp.points,pts):p.co=(*co,1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);c.materials.append(ma);o['blendstra_id']=re.sub('[^a-z0-9_]+','_',name.lower().replace('-','minus'))
 return o
for k in range(4):
 a=k*math.tau/4
 path('Ogive gold panel seam '+str(k),[((r+.006)*math.cos(a),(r+.006)*math.sin(a),z) for r,z in samples if z>3.38],.009,gold)
# Nose star; custom four-point celestial finial on front and rear.
def star_mesh(name,center,scale,material):
 x,y,z=center
 vs=[(x,y,z)]
 for i in range(8):
  a=math.pi/2+i*math.pi/4; rr=scale if i%2==0 else scale*.20
  vs.append((x+rr*math.cos(a),y,z+rr*math.sin(a)*1.35))
 fs=[(0,i+1,(i+1)%8+1) for i in range(8)]
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update()
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);assign(o,material,name)
 s=o.modifiers.new('Badge thickness','SOLIDIFY');s.thickness=.015
for sign in [-1,1]: star_mesh('Sophia nose star '+str(sign),(0,sign*.57,4.04),.105,gold)
# Raised cream lettering and tiny serial stencil follow the front/back tangent.
def lettering(name,text,z,sign,size,material):
 c=bpy.data.curves.new(name,'FONT');c.body=text;c.align_x='CENTER';c.size=size;c.extrude=.001;c.bevel_depth=.0005
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o)
 o.location=(0,sign*(.997 if z<2 else .92),z)
 o.rotation_euler=(math.pi/2 if sign<0 else math.pi/2,0,0 if sign<0 else math.pi)
 c.materials.append(material);o['blendstra_id']=re.sub('[^a-z0-9_]+','_',name.lower().replace('-','minus'))
lettering('Sophia front signature','S O P H I A',1.19,-1,.15,ivory)
lettering('Sophia rear signature','S O P H I A',1.19,1,.15,ivory)
# metadata, editable design brief retained in source
t=bpy.data.texts.new('SOPHIA ROCKET / DESIGN NOTES')
t.write('Original stylized companion rocket. Not a replica of Lynae vehicle. Reference used for dynamic turquoise/lime/purple wrap and angular graphic rhythms. Lunar eclipse: copper blood moon with umbral shadow and craters. Solar eclipse: dark occulting disk and pale/gold corona. Four graffiti-covered stabilizers. Main UV atlas wraps all 360 degrees with identical seam endpoints. Stylized asset; no flight or manufacturing validation.')
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.scene['asset_title']='Sophia — Eclipse Runner'
bpy.context.scene['brief']='360 graffiti companion rocket; solar eclipse and lunar eclipse on opposite sides'

bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT / 'Sophia_Eclipse_Runner.blend'))
bpy.ops.object.select_all(action='SELECT')
for o in list(bpy.context.selected_objects):
 if o.type in {'FONT','CURVE'}:
  bpy.context.view_layer.objects.active=o
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
  bpy.ops.object.convert(target='MESH')
for o in bpy.context.scene.objects:
 if o.type=='MESH':
  bpy.context.view_layer.objects.active=o
  for modifier in list(o.modifiers):
   bpy.ops.object.modifier_apply(modifier=modifier.name)
bpy.ops.export_scene.gltf(filepath=str(OUTPUT / 'Sophia_Eclipse_Runner.glb'),export_format='GLB',export_yup=True,export_materials='EXPORT',export_extras=True)
print('SOPHIA_EXPORT_COMPLETE')

