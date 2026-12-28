"""Original low-poly trees, shrubs and garden furniture for the 3D Yard Studio.

  python scripts/blender/yard_models.py <card-dir> <bark-dir> <out-dir>     (needs the bpy package)

Units are meters, +Y up after export. Leaf cards come from scripts/make-foliage-cards.mjs,
bark from Poly Haven (CC0). Everything else is modeled here.
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix

CARDS, BARK, OUT = sys.argv[-3:]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def image_mat(name, path, alpha=False, rough=0.85):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(path)
    t.image.scale(512, 512)
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    if alpha:
        nt.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
    return m


def flat_mat(name, rgb, rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m


def export(name):
    bpy.ops.export_scene.gltf(filepath=f"{OUT}/{name}.glb", export_format="GLB", export_image_format="WEBP",
                              export_image_quality=82, export_apply=True, export_yup=True)
    print(name, sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"))


# ---------------------------------------------------------------- trees

class Tree:
    def __init__(self, seed):
        self.r = random.Random(seed)
        self.v, self.f, self.uv = [], [], []
        self.leaves = []

    def tube(self, pts, radii, sides=7):
        base = len(self.v)
        run = 0
        for i, (p, r) in enumerate(zip(pts, radii)):
            d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            x = d.orthogonal().normalized() if abs(d.z) < 0.98 else Vector((1, 0, 0))
            x = (x - d * x.dot(d)).normalized()
            y = d.cross(x)
            if i:
                run += (p - pts[i - 1]).length
            for s in range(sides + 1):
                a = s / sides * math.tau
                self.v.append(p + (x * math.cos(a) + y * math.sin(a)) * r)
                self.uv.append((s / sides * 1.5, run * 0.7))
        w = sides + 1
        for i in range(len(pts) - 1):
            for s in range(sides):
                a = base + i * w + s
                self.f.append((a, a + 1, a + w + 1, a + w))

    def branch(self, p, d, length, rad, depth, up, leaf):
        r = self.r
        n = 5 if depth else 7
        pts, radii = [p.copy()], [rad]
        for i in range(n):
            d = (d + Vector((r.gauss(0, .13), r.gauss(0, .13), r.gauss(0, .06) + up * .1))).normalized()
            p = p + d * (length / n)
            pts.append(p.copy())
            radii.append(rad * (1 - .62 * (i + 1) / n))
        self.tube(pts, radii, 7 if depth < 2 else 4)
        if depth >= leaf["depth"] - 1:
            for _ in range(leaf["per"]):
                k = r.randrange(2, len(pts))
                off = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .7))) * leaf["scatter"]
                self.leaves.append((pts[k] + off, leaf["size"] * r.uniform(.75, 1.25)))
        if depth < leaf["depth"]:
            kids = leaf["kids"][depth]
            for k in range(kids):
                i = r.randrange(max(1, n // 2), len(pts))
                a = (k + r.random()) / kids * math.tau
                side = d.orthogonal().normalized()
                side.rotate(Matrix.Rotation(a, 3, d))
                nd = (d * r.uniform(.5, .8) + side * r.uniform(.6, 1)).normalized()
                self.branch(pts[i], nd, length * r.uniform(.58, .76), radii[i] * .68, depth + 1, up, leaf)

    def objects(self, bark, leafmat, center, flat=1.0):
        me = bpy.data.meshes.new("trunk")
        me.from_pydata(self.v, [], self.f)
        uv = me.uv_layers.new()
        for poly in me.polygons:
            poly.use_smooth = True
            for li in poly.loop_indices:
                uv.data[li].uv = self.uv[me.loops[li].vertex_index]
        me.materials.append(bark)
        bpy.context.collection.objects.link(bpy.data.objects.new("trunk", me))
        cards(self.leaves, leafmat, center, self.r, flat)


def cards(leaves, mat, center, r, flat=1.0):
    """Crossed leaf cards whose normals point out of the crown, so light wraps it like a volume."""
    v, f, uvs, nor = [], [], [], []
    for p, s in leaves:
        out = (p - center)
        out.z *= flat
        out = out.normalized() if out.length > .01 else Vector((0, 0, 1))
        for _ in range(2):
            n = (out + Vector((r.gauss(0, .8), r.gauss(0, .8), r.gauss(0, .8)))).normalized()
            x = n.orthogonal().normalized()
            x.rotate(Matrix.Rotation(r.random() * math.tau, 3, n))
            y = n.cross(x)
            b = len(v)
            for cx, cy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                q = p + (x * cx + y * cy) * s * .5
                v.append(q)
                uvs.append(((cx + 1) / 2, (cy + 1) / 2))
                nn = (q - center)
                nn.z *= flat
                nor.append((nn.normalized() * .8 + out * .4 + Vector((0, 0, .25))).normalized())
            f.append((b, b + 1, b + 2, b + 3))
    me = bpy.data.meshes.new("leaf")
    me.from_pydata(v, [], f)
    uv = me.uv_layers.new()
    for l in me.loops:
        uv.data[l.index].uv = uvs[l.vertex_index]
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    me.normals_split_custom_set_from_vertices(nor)
    bpy.context.collection.objects.link(bpy.data.objects.new("leaf", me))


def oak(name, seed, h, per):
    reset()
    t = Tree(seed)
    t.branch(Vector((0, 0, -.1)), Vector((.03, .02, 1)), h * .42, h * .035, 0, .35,
             dict(depth=4, kids=[5, 4, 3, 2], per=per, scatter=.42, size=1.15))
    t.objects(image_mat("bark", f"{BARK}/bark_brown_02/diff.jpg"), image_mat("leaf", f"{CARDS}/oak.png", True), Vector((0, 0, h * .58)))
    export(name)


def pine(name, seed, h):
    reset()
    t = Tree(seed)
    r = t.r
    pts = [Vector((math.sin(i * .5 + seed) * .12, math.cos(i * .37) * .1, h * i / 12 - .1)) for i in range(13)]
    t.tube(pts, [h * .0135 * (1 - .8 * i / 12) for i in range(13)], 8)
    for i in range(34):                                      # loblolly: bare trunk, open crown, needles only at the branch ends
        k = .52 + .46 * (i / 34)
        z = h * k
        ln = (.55 + .45 * math.sin(math.pi * min(1, (k - .5) * 1.75))) * h * .2 * r.uniform(.6, 1.15) * (1 if k < .86 else .6)
        a = i * 2.4 + r.random()
        d = Vector((math.cos(a), math.sin(a), r.uniform(.05, .5)))
        q = [Vector((0, 0, z)) + d * ln * j / 3 + Vector((0, 0, .06 * j * j)) for j in range(4)]
        t.tube(q, [.045, .034, .022, .01], 4)
        for j in range(9):
            p = q[2].lerp(q[3], r.uniform(.1, 1.15))
            t.leaves.append((p + Vector((r.gauss(0, .3), r.gauss(0, .3), r.gauss(.12, .16))), r.uniform(.7, 1.05)))
    t.objects(image_mat("bark", f"{BARK}/pine_bark/diff.jpg"), image_mat("leaf", f"{CARDS}/pine.png", True), Vector((0, 0, h * .68)), .5)
    export(name)


def boxwood():
    reset()
    r = random.Random(4)
    pts = []
    for i in range(150):
        y = 1 - 2 * (i + .5) / 150
        a = i * 2.39996
        q = math.sqrt(1 - y * y)
        p = Vector((math.cos(a) * q, math.sin(a) * q, y)) * r.uniform(.36, .43)
        if p.z > -.3:
            pts.append((p + Vector((0, 0, .36)), r.uniform(.24, .32)))
    cards(pts, image_mat("leaf", f"{CARDS}/boxwood.png", True), Vector((0, 0, .33)), r)
    export("boxwood")


def tall_grass():
    reset()
    r = random.Random(9)
    v, f, col = [], [], []
    for i in range(150):
        a = r.random() * math.tau
        lean = r.uniform(.12, .62)
        ln = r.uniform(.6, 1.05)
        w = .007
        base = Vector((math.cos(a), math.sin(a), 0)) * r.uniform(0, .07)
        side = Vector((-math.sin(a), math.cos(a), 0)) * w
        b = len(v)
        for j in range(5):
            t = j / 4
            p = base + Vector((math.cos(a) * lean * t * t * ln, math.sin(a) * lean * t * t * ln, ln * (t - .28 * lean * t * t)))
            k = 1 - t * .85
            v += [p - side * k, p + side * k]
        for j in range(4):
            f.append((b + j * 2, b + j * 2 + 1, b + j * 2 + 3, b + j * 2 + 2))
    me = bpy.data.meshes.new("blade")
    me.from_pydata(v, [], f)
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(flat_mat("blade", (.17, .23, .07), .7))
    bpy.context.collection.objects.link(bpy.data.objects.new("blade", me))
    export("tall_grass")


# ---------------------------------------------------------------- furniture

def box(size, loc, mat, rot=(0, 0, 0), bevel=.008, seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        m = o.modifiers.new("b", "BEVEL")
        m.width, m.segments = bevel, seg
        m.harden_normals = False
    for p in o.data.polygons:
        p.use_smooth = True
    n = o.modifiers.new("n", "WEIGHTED_NORMAL")
    o.data.materials.append(mat)
    return o


def cyl(r, h, loc, mat, rot=(0, 0, 0), n=16, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object
    for p in o.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    o.data.materials.append(mat)
    return o


def join_by_material():
    for m in list(bpy.data.materials):
        objs = [o for o in bpy.data.objects if o.type == "MESH" and o.data.materials and o.data.materials[0] == m]
        if not objs:
            continue
        for o in objs:
            bpy.context.view_layer.objects.active = o
            for mod in list(o.modifiers):
                bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1:
            bpy.ops.object.join()


def adirondack():
    reset()
    w = flat_mat("wood", (.62, .6, .55), .55)
    for i in range(6):                                     # seat slats, falling to the back
        y = -.33 + i * .1
        box((.52, .085, .02), (0, y, .37 - i * .022), w, (math.radians(-12), 0, 0), .004)
    for i in range(7):                                     # fanned back
        x = (i - 3) * .083
        h = .86 - abs(i - 3) ** 1.6 * .035
        a = math.radians(-24)
        o = box((.072, .018, h), (x * 1.08, .27 + h * .5 * math.sin(-a), .24 + h * .5 * math.cos(a)), w, (a, math.radians((i - 3) * 1.6), 0), .004)
    for s in (-1, 1):
        box((.13, .74, .022), (s * .34, -.02, .56), w, (0, 0, 0), .008)
        box((.025, .09, .56), (s * .3, -.34, .28), w, (0, 0, 0), .004)
        box((.025, .09, .5), (s * .3, .26, .3), w, (0, 0, 0), .004)
        box((.025, .95, .1), (s * .265, .06, .27), w, (math.radians(-14), 0, 0), .004)
    join_by_material()
    export("adirondack")


def lounger():
    reset()
    w = flat_mat("wood", (.33, .2, .11), .55)
    c = flat_mat("cloth", (.84, .81, .74), .95)
    for s in (-1, 1):
        box((.05, 1.95, .09), (s * .31, 0, .28), w)
        for y in (-.86, .55):
            box((.055, .06, .28), (s * .31, y, .14), w)
    for i in range(12):
        box((.58, .07, .018), (0, -.9 + i * .1, .325), w, bevel=.003)
    box((.6, 1.22, .09), (0, -.34, .385), c, bevel=.035, seg=4)
    a = math.radians(38)
    box((.6, .76, .09), (0, .27 + .38 * math.cos(a), .385 + .38 * math.sin(a)), c, (a, 0, 0), .035, 4)
    box((.42, .2, .09), (0, .27 + .62 * math.cos(a), .46 + .62 * math.sin(a)), c, (a, 0, 0), .04, 4)
    box((.05, .04, .5), (0, .62, .4), w, (math.radians(-15), 0, 0))
    join_by_material()
    export("lounger")


def sofa():
    reset()
    w = flat_mat("frame", (.055, .055, .058), .45, .3)
    c = flat_mat("cloth", (.74, .71, .65), .95)
    p = flat_mat("pillow", (.33, .16, .085), .95)
    box((2.1, .82, .05), (0, 0, .24), w)
    for x in (-1, 1):
        for y in (-.36, .36):
            box((.05, .05, .24), (x * 1.0, y, .12), w)
        box((.06, .82, .36), (x * 1.04, 0, .42), w)
    box((2.1, .05, .5), (0, .39, .5), w)
    for i in range(3):
        x = (i - 1) * .66
        box((.65, .68, .17), (x, -.05, .35), c, bevel=.045, seg=4)
        box((.64, .17, .42), (x, .29, .6), c, (math.radians(-9), 0, 0), .06, 4)
    for x, r in ((-.74, .3), (.78, -.25)):
        box((.42, .12, .4), (x, .12, .63), p, (math.radians(-20), 0, r), .055, 4)
    join_by_material()
    export("sofa")


def low_table():
    reset()
    w = flat_mat("frame", (.055, .055, .058), .45, .3)
    t = flat_mat("top", (.5, .47, .42), .7)
    box((1.1, .62, .045), (0, 0, .36), t, bevel=.01)
    for x in (-1, 1):
        for y in (-1, 1):
            box((.045, .045, .34), (x * .48, y * .25, .17), w)
    join_by_material()
    export("low_table")


def umbrella():
    reset()
    m = flat_mat("pole", (.3, .19, .11), .5)
    c = flat_mat("cloth", (.86, .83, .76), .95)
    b = flat_mat("base", (.1, .1, .105), .6)
    cyl(.024, 2.55, (0, 0, 1.3), m)
    cyl(.27, .08, (0, 0, .04), b, n=28)
    v, f = [(0, 0, 2.62)], []
    n = 8
    for ring, (rad, z) in enumerate(((.75, 2.44), (1.42, 2.14), (1.42, 1.98))):
        for i in range(n * 4):
            a = i / (n * 4) * math.tau
            seg = abs(((i % 4) - 0) / 4)
            sag = math.sin(math.pi * seg)
            rr = rad * (1 - .055 * sag)
            v.append((math.cos(a) * rr, math.sin(a) * rr, z - .035 * sag * (ring + 1) * .5 + (.05 * sag if ring == 2 else 0)))
    m4 = n * 4
    for i in range(m4):
        j = (i + 1) % m4
        f.append((0, 1 + i, 1 + j))
        for k in range(2):
            f.append((1 + k * m4 + i, 1 + (k + 1) * m4 + i, 1 + (k + 1) * m4 + j, 1 + k * m4 + j))
    me = bpy.data.meshes.new("canopy")
    me.from_pydata(v, [], f)
    me.materials.append(c)
    bpy.context.collection.objects.link(bpy.data.objects.new("canopy", me))
    for i in range(n):
        a = i / n * math.tau
        d = Vector((math.cos(a), math.sin(a), -.36)).normalized()
        o = cyl(.008, 1.5, Vector((0, 0, 2.6)) + d * .75, m, d.to_track_quat("Z", "Y").to_euler(), 6)
    join_by_material()
    export("umbrella")


def grill():
    reset()
    s = flat_mat("steel", (.62, .63, .64), .28, 1)
    d = flat_mat("dark", (.03, .03, .032), .5)
    box((.95, .6, .2), (0, 0, .1), s, bevel=.012)
    box((.97, .03, .16), (0, -.315, .1), s, bevel=.008)
    for i in range(4):
        cyl(.028, .04, (-.33 + i * .22, -.345, .1), d, (math.pi / 2, 0, 0), 20)
    v, f = [], []                                            # curved hood
    for i in range(11):
        a = math.radians(4 + 86 * i / 10)
        for x in (-.47, .47):
            v.append((x, .28 - .56 * math.cos(math.radians(90) - a) if False else .29 - .55 * math.cos(a), .21 + .33 * math.sin(a)))
    for i in range(10):
        f.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
    b = len(v)
    v += [(-.47, .29, .21), (.47, .29, .21), (.47, .29, .54), (-.47, .29, .54)]
    f.append((b + 1, b, b + 3, b + 2))
    f.append(tuple([b] + [i * 2 for i in range(11)]))
    f.append(tuple([b + 1] + [i * 2 + 1 for i in range(10, -1, -1)]))
    me = bpy.data.meshes.new("hood")
    me.from_pydata(v, [], f)
    me.materials.append(s)
    o = bpy.data.objects.new("hood", me)
    bpy.context.collection.objects.link(o)
    cyl(.013, .74, (0, -.3, .33), s, (0, math.pi / 2, 0), 12)
    for x in (-.34, .34):
        box((.02, .07, .02), (x, -.27, .33), s, bevel=.003)
    join_by_material()
    export("grill")


oak("oak_a", 11, 9.5, 5)
oak("oak_b", 29, 8.2, 5)
pine("pine", 3, 17)
boxwood()
tall_grass()
adirondack()
lounger()
sofa()
low_table()
umbrella()
grill()
