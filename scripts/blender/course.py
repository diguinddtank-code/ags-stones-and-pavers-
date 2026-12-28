"""One course of split-face wall block seen straight on: the divider between sections.
  python course.py <stone_dir> <out.png>      (reuses the block modelling of wall_section.py)"""
import sys, os, re
stone, out = sys.argv[1], sys.argv[2]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "wall_section.py"), encoding="utf-8").read()
head, tail = src.split("# ---------- ground pieces")[0], src.split("# ---------- blocks ----------")[1].split("BL = .45")[0]
sys.argv = ["wall_section.py", stone, os.path.dirname(out) or "."]
exec(compile(head + tail, "wall_section.py", "exec"))
x, r = 0.0, random.Random(8)
while x < 5.4:
    w = r.choice((.45, .45, .34, .56)); w = 5.4 - x if 5.4 - x - w < .3 else w
    block("b", x, x + w, 0, .3, .2, 0, BLOCK, face=.03); x += w
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
bg = world.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.7, .76, .86, 1); bg.inputs[1].default_value = .6
l = bpy.data.lights.new("s", "SUN"); l.energy = 5; l.color = (1, .9, .76); l.angle = .03; o = bpy.data.objects.new("s", l); o.rotation_euler = (math.radians(38), 0, math.radians(-58)); COL.objects.link(o)
cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = 5.4; c = bpy.data.objects.new("c", cam); c.location = (2.7, -4, .1); c.rotation_euler = (math.pi / 2, 0, 0); COL.objects.link(c); sc.camera = c
sc.render.engine = "CYCLES"; sc.cycles.samples = 48; sc.cycles.use_denoising = True
pref = bpy.context.preferences.addons["cycles"].preferences
try:
    pref.compute_device_type = "OPTIX"; pref.get_devices()
    for d in pref.devices: d.use = d.type == "OPTIX"
    sc.cycles.device = "GPU"
except TypeError: pass
sc.render.film_transparent = True; sc.render.resolution_x = 2700; sc.render.resolution_y = 100
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .3
sc.render.filepath = out; bpy.ops.render.render(write_still=True)
