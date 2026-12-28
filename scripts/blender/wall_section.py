"""
Cutaway of a segmental retaining wall being built, for the build video on
the site. Everything is modelled here; surfaces use the CC0 scans already in
public/yard/stone (ambientCG, Poly Haven).

  python wall_section.py <stone_dir> <out_dir> [frames=all|0,30,60] [width] [samples]

Axes: x along the wall (cut face at x = 0), y into the hill, z up. Meters.
"""
import bpy, bmesh, math, os, random, sys
from mathutils import Vector, noise

STONE, OUT = sys.argv[1], sys.argv[2]
N = 127  # 24 frames a second
WHICH = range(N) if len(sys.argv) < 4 or sys.argv[3] == "all" else [int(q) for q in sys.argv[3].split(",")]
W = int(sys.argv[4]) if len(sys.argv) > 4 else 1400
SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 40
os.makedirs(OUT, exist_ok=True)
R = random.Random(4)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
COL = sc.collection

# ---------- materials ----------
def mat(name, tex=None, color=(1, 1, 1), scale=1.0, rough=.9, bump=.6, vary=0.0, disp_name="nor"):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; L = nt.links.new; bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Specular IOR Level"].default_value = .25
    if not tex:
        bsdf.inputs["Base Color"].default_value = (*color, 1); return m
    co = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale,) * 3
    L(co.outputs["Object"], mp.inputs["Vector"])
    if vary:
        oi = nt.nodes.new("ShaderNodeObjectInfo"); mu = nt.nodes.new("ShaderNodeVectorMath"); mu.operation = "SCALE"
        mu.inputs[0].default_value = (7.1, 3.3, 5.7); L(oi.outputs["Random"], mu.inputs["Scale"]); L(mu.outputs[0], mp.inputs["Location"])
    def img(kind, data):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{STONE}/{tex}/{kind}.webp"); t.projection = "BOX"; t.projection_blend = .25
        if data: t.image.colorspace_settings.name = "Non-Color"
        L(mp.outputs["Vector"], t.inputs["Vector"]); return t
    d = img("diff", False)
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1
    L(d.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = (*[c * 1.75 for c in color], 1)
    out = mx.outputs[2]
    if vary:
        hs = nt.nodes.new("ShaderNodeHueSaturation"); mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs[3].default_value = 1 - vary; mr.inputs[4].default_value = 1 + vary
        L(oi.outputs["Random"], mr.inputs[0]); L(mr.outputs[0], hs.inputs["Value"]); L(out, hs.inputs["Color"]); out = hs.outputs[0]
    L(out, bsdf.inputs["Base Color"])
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump; b.inputs["Distance"].default_value = .02
    L(d.outputs["Color"], b.inputs["Height"]); L(b.outputs[0], bsdf.inputs["Normal"])
    return m

CLAY = mat("clay", "soil", (.40, .185, .11), .9, .95, .9)
FILL = mat("fill", "soil", (.44, .245, .155), 1.4, .95, 1)
LOAM = mat("loam", "soil", (.20, .115, .07), 1.6, .95, 1)
BLOCK = mat("block", "split", (.42, .325, .23), 1.15, .85, .7, .24)
CAPM = mat("cap", "granite", (.42, .35, .27), 1.0, .8, .2, .08)
CHIP = mat("chip", "gravel", (.29, .283, .27), 2.2, .85, .3, .3)
PIPE = mat("pipe", None, (.86, .86, .83), rough=.4)
HOLE = mat("hole", None, (.02, .02, .02), rough=1)
GRID = mat("grid", None, (.02, .022, .024), rough=.55)
GRASS = mat("grass", None, (.105, .175, .035), rough=.7)

def link(name, me, m):
    o = bpy.data.objects.new(name, me); COL.objects.link(o); me.materials.append(m); return o

# ---------- ground pieces: a y/z outline pushed along x, with an uneven top ----------
LEN = 3.3
def slab(name, pts, m, x0=0.0, x1=LEN, seg=.055, rough=.012, top_rough=None):
    """pts: outline in (y, z), counter-clockwise."""
    top_rough = rough if top_rough is None else top_rough
    bm = bmesh.new()
    nx = max(2, int((x1 - x0) / seg)); ring = []
    for i, p in enumerate(pts):
        q = pts[(i + 1) % len(pts)]; n = max(1, int(math.dist(p, q) / seg))
        ring += [(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n) for k in range(n)]
    rows = [[bm.verts.new((x0 + (x1 - x0) * i / nx, y, z)) for y, z in ring] for i in range(nx + 1)]
    for a, b in zip(rows, rows[1:]):
        for k in range(len(ring)): bm.faces.new((a[k], a[(k + 1) % len(ring)], b[(k + 1) % len(ring)], b[k]))
    ends = [bm.faces.new(rows[0]), bm.faces.new(list(reversed(rows[-1])))]
    bmesh.ops.triangulate(bm, faces=ends)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    zb = min(z for _, z in pts)
    for v in bm.verts:
        if v.co.z > zb + .01:
            v.co.z += noise.noise(v.co * 5) * top_rough + noise.noise(v.co * 17) * top_rough * .5
        if v.co.x > x0 + .01: v.co.y += noise.noise(v.co * 6 + Vector((9, 0, 0))) * rough
        else: v.co.x -= abs(noise.noise(v.co * 9)) * .012
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return link(name, me, m)

H, D, COURSES, BAT = .2, .3, 8, .022
Z0 = -.17                                       # bottom of the buried course
top = Z0 + COURSES * H                          # 1.43
slope = lambda z: .82 + (z + .35) * .42         # excavated face of the hill
GRADE = top + .035

G = GRADE - .1
slab("native", [(-1.15, -.66), (2.75, -.66), (2.75, -.35), (-1.15, -.35)], CLAY, rough=.0, top_rough=.012)
slab("front", [(-1.15, -.36), (-.16, -.36), (-.26, -.02), (-1.15, -.02)], CLAY, rough=.0, top_rough=.02)
slab("hill", [(slope(-.36), -.36), (2.75, -.36), (2.75, G), (slope(G), G)], CLAY, rough=.03, top_rough=.02)

# ---------- crushed stone ----------
def rock(r, seed):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
    for v in bm.verts: v.co *= .72 + .5 * abs(noise.noise(v.co * (1.1 / r) + Vector((seed, 0, 0)))) + .1 * (seed % 3); 
    s = (1, .8 + .1 * (seed % 4), .7); 
    for v in bm.verts: v.co = Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
    me = bpy.data.meshes.new("rock"); bm.to_mesh(me); bm.free(); return me
def heap(name, y0, y1, z0, z1, r, count, xmax=LEN, y1f=None):
    """Stones packed near the surfaces that can be seen: the cut, the top and the front."""
    kinds = [rock(r, s) for s in range(7)]
    vs, fs, off = [], [], 0
    for i in range(count):
        z = z0 + r * .6 + R.random() * (z1 - z0 - r * .6); yb = y1f(z) if y1f else y1
        face = R.random()
        x = R.random() * .09 if face < .42 else .02 + R.random() * (xmax - .04)
        if face >= .42 and R.random() < .75: z = z1 - R.random() * r * 1.3
        y = y0 + r * .5 + R.random() * (yb - y0 - r)
        k = kinds[i % 7]; rot = Vector((R.random(), R.random(), R.random())) * 6.28
        from mathutils import Euler
        M = Euler(rot).to_matrix(); s = .7 + R.random() * .6
        vs += [M @ (v.co * s) + Vector((x + r * .3, y, z)) for v in k.vertices]
        fs += [[q + off for q in f.vertices] for f in k.polygons]; off += len(k.vertices)
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); 
    o = link(name, me, CHIP); o.pass_index = 1
    return o

pad = heap("pad", -.17, .74, -.35, Z0, .021, 5200)
padcore = slab("padcore", [(-.16, -.35), (.8, -.35), (.8, Z0 - .02), (-.16, Z0 - .02)], CHIP, x0=.03, rough=.004)

# ---------- blocks ----------
def block(name, x0, x1, z, d, h, y, m, face=.022, tail=True):
    w = x1 - x0 - .004; h2 = h - .003
    bm = bmesh.new(); nx, nz = max(3, int(w / .022)), max(3, int(h2 / .022))
    g = [[None] * (nz + 1) for _ in range(nx + 1)]; sd = Vector((x0 * 7, z * 9, R.random() * 40))
    for i in range(nx + 1):
        for k in range(nz + 1):
            u, v = i / nx, k / nz
            e = min(1, min(u, 1 - u) * w / .03) * min(1, min(v, 1 - v) * h2 / .03)
            q = sd + Vector((u * w * 8, v * h2 * 8, 0))
            bulge = (.35 + .65 * abs(noise.noise(q)) + .3 * noise.noise(q * 2.7)) * face * e ** .5
            g[i][k] = bm.verts.new((u * w, -bulge, v * h2))
    for i in range(nx):
        for k in range(nz): bm.faces.new((g[i][k], g[i + 1][k], g[i + 1][k + 1], g[i][k + 1]))
    t = .05 if tail else 0                      # blocks taper toward the back
    b = [bm.verts.new(p) for p in ((t * .5, d, 0), (w - t * .5, d, 0), (w - t * .5, d, h2), (t * .5, d, h2))]
    L0, R0 = g[0], g[nx]; B0, T0 = [c[0] for c in g], [c[nz] for c in g]
    bm.faces.new([b[0], b[3]] + L0[::-1]); bm.faces.new([b[2], b[1]] + R0)
    bm.faces.new([b[1], b[0]] + B0); bm.faces.new([b[3], b[2]] + T0[::-1]); bm.faces.new((b[1], b[2], b[3], b[0]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(name, me, m); o.location = (x0 + .002, y, z)
    return o

BL = .45
blocks = []
for c in range(COURSES):
    x = 0.0; first = c % 2
    while x < LEN - .01:
        e = min(LEN, x + (BL / 2 if first else BL)); first = 0
        blocks.append((c, x / LEN, block(f"b{c}", x, e, Z0 + c * H, D, H, c * BAT, BLOCK))); x = e
caps = []
n = 8
for i in range(n):
    caps.append((i / n, block("cap", i * LEN / n, (i + 1) * LEN / n, top, D + .06, .075, COURSES * BAT - .045, CAPM, face=.005, tail=False)))

# ---------- drainage column, backfill lifts, geogrid, pipe ----------
lifts = []
for c in range(COURSES):
    z0 = Z0 + c * H; z1 = z0 + H - .012; yb = c * BAT + D + .004
    stone_to = yb + .26
    if c == COURSES - 1: z1 = z0 + H - .06
    g = heap(f"drain{c}", yb, stone_to, z0, z1, .024, 1500)
    gc = slab(f"drainc{c}", [(yb, z0), (stone_to, z0), (stone_to, z1 - .02), (yb, z1 - .02)], CHIP, x0=.035, rough=.003)
    s = slab(f"lift{c}", [(stone_to, z0), (slope(z0) + .02, z0), (slope(z1) + .02, z1), (stone_to, z1)], FILL, rough=.012)
    lifts.append((c, g, gc, s))
bpy.ops.mesh.primitive_cylinder_add(radius=.052, depth=LEN + .05, vertices=40, location=(LEN / 2 - .03, D + .16, Z0 + .085), rotation=(0, math.pi / 2, 0))
pipe = bpy.context.object; pipe.data.materials.append(PIPE)
bpy.ops.mesh.primitive_cylinder_add(radius=.041, depth=.02, vertices=40, location=(-.058, D + .16, Z0 + .085), rotation=(0, math.pi / 2, 0))
hole = bpy.context.object; hole.data.materials.append(HOLE); hole.parent = pipe; hole.matrix_parent_inverse = pipe.matrix_world.inverted()
for p in pipe.data.polygons: p.use_smooth = True

def geogrid(c):
    z = Z0 + (c + 1) * H - .002; y0 = c * BAT + .06; y1 = slope(z) - .02
    vs, fs = [], []
    def bar(a, b, w):
        dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy); px, py = -dy / l * w, dx / l * w; o = len(vs)
        for zz in (0, .004): vs.extend([(a[0] - px, a[1] - py, zz), (b[0] - px, b[1] - py, zz), (b[0] + px, b[1] + py, zz), (a[0] + px, a[1] + py, zz)])
        fs.extend([[o + q for q in f] for f in ((0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))])
    x = .0
    while x < LEN: bar((x, 0), (x, y1 - y0), .0035); x += .042
    y = .0
    while y < y1 - y0: bar((0, y), (LEN, y), .003); y += .06
    me = bpy.data.meshes.new("grid"); me.from_pydata(vs, [], fs)
    o = link(f"grid{c}", me, GRID); o.location = (0, y0, z); return c, o
grids = [geogrid(c) for c in (2, 4)]

# ---------- finish: toe fill, loam, grass ----------
toe = slab("toe", [(-.27, -.34), (-.004, -.34), (-.004, -.0), (-.27, -.0)], FILL, rough=.006)
loamF = slab("loamF", [(-1.15, -.03), (-.01, -.03), (-.01, .03), (-1.15, .03)], LOAM, rough=.008)
yc = COURSES * BAT + D + .02
loamB = slab("loamB", [(yc, top - .07), (2.75, top - .13), (2.75, GRADE + .01), (yc, GRADE + .01)], LOAM, rough=.01)
def turf(name, y0, y1, z, count):
    vs, fs = [], []
    for i in range(count):
        x, y = R.random() * LEN, y0 + R.random() * (y1 - y0)
        if R.random() < .14: x = R.random() * .03
        a, h, ln, w = R.random() * 6.28, .035 + R.random() * .045, .01 + R.random() * .03, .0026
        zz = z + noise.noise(Vector((x, y, z)) * 5) * .008; cx, cy = math.cos(a), math.sin(a); o = len(vs)
        vs += [(x - cy * w, y + cx * w, zz), (x + cy * w, y - cx * w, zz), (x + cx * ln * .4 + cy * w * .7, y + cy * ln * .4 - cx * w * .7, zz + h * .6),
               (x + cx * ln * .4 - cy * w * .7, y + cy * ln * .4 + cx * w * .7, zz + h * .6), (x + cx * ln, y + cy * ln, zz + h)]
        fs += [[o, o + 1, o + 2, o + 3], [o + 3, o + 2, o + 4]]
    me = bpy.data.meshes.new(name); me.from_pydata([(a, b, c - z) for a, b, c in vs], [], fs); o = link(name, me, GRASS); o.location.z = z; return o
nt = GRASS.node_tree; geo = nt.nodes.new("ShaderNodeNewGeometry"); rp = nt.nodes.new("ShaderNodeValToRGB")
rp.color_ramp.elements[0].color = (.06, .115, .02, 1); rp.color_ramp.elements[1].color = (.2, .27, .075, 1)
nt.links.new(geo.outputs["Random Per Island"], rp.inputs[0]); nt.links.new(rp.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
grassF = turf("grassF", -1.15, -.02, .028, 42000)
grassB = turf("grassB", yc, 2.74, GRADE + .004, 72000)

# ---------- light and camera ----------
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
bg = world.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.62, .72, .86, 1); bg.inputs[1].default_value = .75
def sun(rot, e, col, size):
    l = bpy.data.lights.new("s", "SUN"); l.energy = e; l.color = col; l.angle = math.radians(size); o = bpy.data.objects.new("s", l); o.rotation_euler = [math.radians(q) for q in rot]; COL.objects.link(o)
sun((52, 0, -47), 4.3, (1, .9, .76), 1.6)
sun((60, 0, 40), .5, (.8, .88, 1), 30)
cam = bpy.data.cameras.new("c"); cam.lens = 49; co = bpy.data.objects.new("c", cam); COL.objects.link(co); sc.camera = co
target = Vector((1.46, .56, .2))

# ---------- render ----------
sc.render.engine = "CYCLES"; cy = sc.cycles
pref = bpy.context.preferences.addons["cycles"].preferences
for kind in ("OPTIX", "CUDA"):
    try:
        pref.compute_device_type = kind; pref.get_devices(); gpu = [d for d in pref.devices if d.type == kind]
        if gpu:
            for d in pref.devices: d.use = d.type == kind
            cy.device = "GPU"; break
    except TypeError: pass
print("device", cy.device, pref.compute_device_type, flush=True)
cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 5; cy.use_adaptive_sampling = True
sc.render.use_persistent_data = True
sc.render.film_transparent = True
sc.render.resolution_x = W; sc.render.resolution_y = int(W * .72); sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = .25

clamp = lambda t: max(0.0, min(1.0, t))
out3 = lambda t: 1 - (1 - clamp(t)) ** 3
def drop(o, t, z, height=.55):
    """Weight: falls fast, stops dead, never bounces."""
    t = clamp(t); o.hide_render = t <= 0
    o.location.z = z + height * (1 - t * t * (3 - 2 * t)) if t < 1 else z
def rise(o, t, zb):
    t = clamp(t); o.hide_render = t <= 0.001
    s = max(.02, out3(t)); o.scale.z = s; o.location.z = zb * (1 - s)

# timeline in 0..1: base .06-.16, courses .16-.80, cap .80-.88, grass .86-.98
C0, CS = .17, .078
for f in WHICH:
    t = f / (N - 1)
    b = (t - .05) / .1
    rise(pad, b, -.35); rise(padcore, b, -.35)
    for c, u, o in blocks: drop(o, (t - (C0 + c * CS + u * CS * .5)) / .035, Z0 + c * H)
    for c, g, gc, s in lifts:
        q = (t - (C0 + c * CS + CS * .62)) / (CS * .5); zb = Z0 + c * H
        rise(g, q, zb); rise(gc, q, zb); rise(s, q - .18, zb)
    pipe.hide_render = hole.hide_render = t < C0 + CS * .45
    drop(pipe, (t - (C0 + CS * .45)) / .03, Z0 + .085, .4)
    for c, o in grids:
        q = clamp((t - (C0 + (c + 1) * CS - .012)) / .035); o.hide_render = q <= 0; o.scale.y = max(.01, out3(q))
    rise(toe, (t - (C0 + CS * 1.1)) / .04, -.34)
    for u, o in caps: drop(o, (t - (.80 + u * .05)) / .03, top, .4)
    rise(loamF, (t - .84) / .04, -.03); rise(loamB, (t - .84) / .04, top - .07)
    for o in (grassF, grassB):
        g = clamp((t - .885) / .09); o.hide_render = g <= 0; o.scale.z = max(.02, out3(g))
    # a slow push-in and a few degrees of orbit
    e = t * t * (3 - 2 * t); a = math.radians(-128 + 9 * e); r = 8.3 - .7 * e
    co.location = target + Vector((math.cos(a) * r * .93, math.sin(a) * r * .93, 3.0 - .35 * e))
    co.rotation_euler = (target - co.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = f"{OUT}/f{f:03d}.png"
    bpy.ops.render.render(write_still=True)
    print("frame", f, flush=True)
