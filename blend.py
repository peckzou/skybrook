import bpy, mathutils,os,math
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath("models/Skybrook.glb"))
s=bpy.context.scene
s.name='Skybrook'
s.world=bpy.data.worlds.new('Apricot sky')
s.world.color=(.59,.77,.86)
s.render.resolution_x=1520;s.render.resolution_y=1140;s.render.resolution_percentage=100
s.render.fps=24;s.frame_end=240
collections={}
for o in list(s.objects):
 if o.type!='MESH':continue
 group='Terraces'
 for prefix,kind in [('Cedar','Forest'),('Blossom','Orchard'),('River','Stones'),('Wildflowers','Wildflowers'),('Mill','Mill'),('Vermilion','Bridge'),('Waterfall','Water'),('Running','Water'),('Spring','Water')]:
  if o.name.startswith(prefix):group=kind
 if group not in collections:
  collections[group]=bpy.data.collections.new(group);s.collection.children.link(collections[group])
 collections[group].objects.link(o)
 for c in list(o.users_collection):
  if c!=collections[group]:c.objects.unlink(o)
 if o.name.replace('_',' ').startswith('Mill Wheel'):
  o.rotation_mode='XYZ'
  for frame,a in [(1,0),(241,-math.tau*2)]:
   o.rotation_euler[0]=a;o.keyframe_insert(data_path='rotation_euler',frame=frame)
  for fc in o.animation_data.action.fcurves:
   for p in fc.keyframe_points:p.interpolation='LINEAR'
s.frame_set(1)
bpy.ops.object.camera_add(location=(9,-24,17))
cam=bpy.context.object;s.camera=cam
cam.rotation_euler=(mathutils.Vector((0,0,1))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=24
for pos,strength,col in [((-10,-8,16),2.7,(1,.8,.57)),((4,8,6),1,(1,.72,.6))]:
 bpy.ops.object.light_add(type='SUN',location=pos);l=bpy.context.object;l.rotation_euler=(-mathutils.Vector(pos)).to_track_quat('-Z','Y').to_euler();l.data.energy=strength;l.data.angle=.19;l.data.color=col
bpy.ops.object.select_all(action='DESELECT')
for a in bpy.context.screen.areas:
 if a.type=='VIEW_3D':
  v=a.spaces.active;v.shading.color_type='VERTEX';v.shading.show_cavity=True;v.shading.cavity_type='WORLD';v.overlay.show_overlays=False;v.region_3d.view_distance=24;v.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
print(len(s.objects),[o.name for o in s.objects if o.name.startswith('Mill')])
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Skybrook.blend'),compress=True)
