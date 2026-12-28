"""
The home in the 3D Yard Studio, modelled piece by piece: every shingle, veneer
stone, batten and muntin is geometry. No textures are embedded; materials are
matched by name in components/yard/House.tsx.

  python house.py <out_dir>      ->  house.glb, clad_white.glb, clad_sage.glb, clad_brick.glb, neighbor_a.glb, neighbor_b.glb

Coordinates in this file are the scene's: x right, y up, +z toward the street. Meters.
"""
import bpy, math, random, sys
from mathutils import Vector as V

OUT = sys.argv[-1]
R = random.Random(12)
UP = V((0, 1, 0))
UV = 64.0            # meters covered by texture space 0..1, so coordinates pack into 16 bits (UV_SPAN in House.tsx)
lerp = lambda a, b, t: a + (b - a) * t


class Part:
    """Loose polygons of one material, with a color and a texture offset per piece."""
    def __init__(s): s.v, s.f, s.uv, s.c = [], [], [], []

    def face(s, pts, out, c=(1, 1, 1), off=(0, 0), axis=None):
        pts = [V(p) for p in pts]
        n = V((0, 0, 0))
        for i, p in enumerate(pts): n += p.cross(pts[(i + 1) % len(pts)])
        if n.dot(V(out)) < 0: pts.reverse(); n = -n
        n = n.normalized() if n.length else UP
        # texture runs along the piece, in meters
        if axis: u = V(axis)
        elif abs(n.y) > .75: u = V((1, 0, 0))
        else: u = UP.cross(n).normalized()
        w = n.cross(u).normalized()
        b = len(s.v)
        for p in pts: s.v.append(p); s.uv.append((p.dot(u) + off[0], p.dot(w) + off[1])); s.c.append(c)
        s.f.append(tuple(range(b, b + len(pts))))


class Model:
    def __init__(s): s.parts = {}
    def __getitem__(s, k): return s.parts.setdefault(k, Part())

    def box(s, m, a, b, c=(1, 1, 1), off=(0, 0), skip=""):
        (x0, y0, z0), (x1, y1, z1) = [min(p, q) for p, q in zip(a, b)], [max(p, q) for p, q in zip(a, b)]
        P = s[m]
        F = {"-x": ([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], (-1, 0, 0)), "+x": ([(x1, y0, z0), (x1, y0, z1), (x1, y1, z1), (x1, y1, z0)], (1, 0, 0)),
             "-y": ([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], (0, -1, 0)), "+y": ([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], (0, 1, 0)),
             "-z": ([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], (0, 0, -1)), "+z": ([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], (0, 0, 1))}
        for k, (p, n) in F.items():
            if k not in skip: P.face(p, n, c, off)

    def beam(s, m, a, b, w, h, c=(1, 1, 1), up=UP):
        """Square timber from a to b."""
        a, b = V(a), V(b); d = (b - a).normalized()
        x = d.cross(V(up)); x = x.normalized() if x.length > .01 else V((1, 0, 0)); y = x.cross(d)
        q = [x * i * w / 2 + y * j * h / 2 for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        P = s[m]
        for i in range(4):
            j = (i + 1) % 4
            P.face([a + q[i], a + q[j], b + q[j], b + q[i]], q[i] + q[j], c, axis=d)
        P.face([a + k for k in q], -d, c); P.face([b + k for k in q], d, c)

    def tube(s, m, pts, r, n=8, c=(1, 1, 1)):
        P = s[m]; pts = [V(p) for p in pts]; rings = []
        for i, p in enumerate(pts):
            d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            x = d.cross(UP if abs(d.y) < .9 else V((1, 0, 0))).normalized(); y = d.cross(x)
            rings.append([p + (x * math.cos(k / n * math.tau) + y * math.sin(k / n * math.tau)) * r for k in range(n)])
        for i in range(len(pts) - 1):
            for k in range(n):
                q = [rings[i][k], rings[i][(k + 1) % n], rings[i + 1][(k + 1) % n], rings[i + 1][k]]
                P.face(q, (q[0] + q[1]) / 2 - pts[i], c)

    def export(s, name):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        tri = 0
        for k, p in s.parts.items():
            if not p.f: continue
            me = bpy.data.meshes.new(k)
            me.from_pydata([(v.x, -v.z, v.y) for v in p.v], [], p.f)
            uv = me.uv_layers.new(); ca = me.color_attributes.new("Color", "BYTE_COLOR", "POINT")
            for l in me.loops: u, v = p.uv[l.vertex_index]; uv.data[l.index].uv = (u / UV + .5, v / UV + .5)
            for i, c in enumerate(p.c): ca.data[i].color = (*[max(0, min(1, q)) for q in c], 1)
            m = bpy.data.materials.new(k); m.use_nodes = True; me.materials.append(m)
            nt = m.node_tree; vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = "Color"; nt.links.new(vc.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
            bpy.context.collection.objects.link(bpy.data.objects.new(k, me))
            tri += sum(len(f) - 2 for f in p.f)
        bpy.ops.export_scene.gltf(filepath=f"{OUT}/{name}.glb", export_format="GLB", export_yup=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False)
        print(name, tri, "triangles", flush=True)


class Wall:
    """A vertical plane. s runs along it, y up, d outward."""
    def __init__(w, a, b, out, y0, y1, gable=0.0):
        w.a, w.len = V((a[0], 0, a[1])), math.dist(a, b)
        w.u = (V((b[0], 0, b[1])) - w.a).normalized(); w.n = V((out[0], 0, out[1]))
        w.y0, w.y1, w.gable, w.open = y0, y1, gable, []
    def p(w, s, y, d=0.0): return w.a + w.u * s + w.n * d + UP * y
    def top(w, s): return w.y1 + (w.gable * (1 - abs(2 * s / w.len - 1)) if w.gable else 0)
    def hole(w, s, y, W, H): w.open.append((s - W / 2, s + W / 2, y - H / 2, y + H / 2))
    def rowspans(w, y0, y1, pad=0.0):
        """Free stretches of a horizontal strip, around openings and under the gable."""
        a, b = 0.0, w.len
        if y1 > w.y1 + 1e-6:
            if not w.gable: return []
            k = ((y0 + y1) / 2 - w.y1) / w.gable * w.len / 2; a, b = max(0, k), w.len - max(0, k)
        cuts = sorted((o[0] - pad, o[1] + pad) for o in w.open if o[2] - pad < y1 - 1e-6 and o[3] + pad > y0 + 1e-6)
        out = []
        for c0, c1 in cuts:
            if c0 > a: out.append((a, min(b, c0)))
            a = max(a, c1)
        if b > a: out.append((a, b))
        return [(p, q) for p, q in out if q - p > .02]
    def colspans(w, s, pad=0.0):
        a, b = w.y0, w.top(s); out = []
        for o in sorted((o for o in w.open if o[0] - pad < s < o[1] + pad), key=lambda o: o[2]):
            if o[2] - pad > a: out.append((a, min(b, o[2] - pad)))
            a = max(a, o[3] + pad)
        if b > a: out.append((a, b))
        return out


def wbox(M, w, m, s0, s1, y0, y1, d0, d1, c=(1, 1, 1), off=(0, 0), back=False):
    p = w.p; P = M[m]
    P.face([p(s0, y0, d1), p(s1, y0, d1), p(s1, y1, d1), p(s0, y1, d1)], w.n, c, off)
    P.face([p(s0, y0, d0), p(s0, y0, d1), p(s0, y1, d1), p(s0, y1, d0)], -w.u, c, off); P.face([p(s1, y0, d0), p(s1, y0, d1), p(s1, y1, d1), p(s1, y1, d0)], w.u, c, off)
    P.face([p(s0, y1, d0), p(s1, y1, d0), p(s1, y1, d1), p(s0, y1, d1)], UP, c, off); P.face([p(s0, y0, d0), p(s1, y0, d0), p(s1, y0, d1), p(s0, y0, d1)], -UP, c, off)
    if back: P.face([p(s0, y0, d0), p(s1, y0, d0), p(s1, y1, d0), p(s0, y1, d0)], -w.n, c, off)


# ---------------------------------------------------------------- cladding

def flat(M, w, m="clad"):
    ys = sorted({w.y0, w.y1, *[q for o in w.open for q in o[2:] if w.y0 < q < w.y1]})
    for y0, y1 in zip(ys, ys[1:]):
        for a, b in w.rowspans(y0, y1): M[m].face([w.p(a, y0), w.p(b, y0), w.p(b, y1), w.p(a, y1)], w.n)
    if w.gable:
        n = 24
        for i in range(n):
            y0, y1 = w.y1 + w.gable * i / n, w.y1 + w.gable * (i + 1) / n
            k0, k1 = i / n * w.len / 2, (i + 1) / n * w.len / 2
            holes = [o for o in w.open if o[2] < y1 and o[3] > y0]
            segs = [(k0, k1, w.len - k0, w.len - k1)]
            if holes:
                o0, o1 = min(o[0] for o in holes), max(o[1] for o in holes)
                segs = [(k0, k1, max(k0, o0), max(k1, o0)), (min(w.len - k0, o1), min(w.len - k1, o1), w.len - k0, w.len - k1)]
            for a0, a1, b0, b1 in segs:
                if b0 - a0 > .001: M[m].face([w.p(a0, y0), w.p(b0, y0), w.p(b1, y1), w.p(a1, y1)] if b1 - a1 > .001 else [w.p(a0, y0), w.p(b0, y0), w.p(a1, y1)], w.n)

def battens(M, w):
    flat(M, w); n = round(w.len / .4)
    for i in range(n + 1):
        s = min(max(i * w.len / n, .03), w.len - .03)
        for a, b in w.colspans(s, .1):
            if b - a > .05: wbox(M, w, "clad", s - .024, s + .024, a, b, 0, .021)

def laps(M, w, e=.155):
    y = w.y0; hi = w.y1 + w.gable
    while y < hi - .02:
        t = min(hi, y + e)
        for a, b in w.rowspans(y, t, 0.0):
            x = a
            while x < b - .01:                                  # boards butt at random lengths
                q = b if b - x < 2.6 else min(b, x + 2.2 + R.random() * 1.9)
                k = .965 + R.random() * .06; c = (k, k, k); o = (R.random() * 5, 0)
                M["clad"].face([w.p(x, y, .024), w.p(q, y, .024), w.p(q, t, .004), w.p(x, t, .004)], w.n, c, o)
                M["clad"].face([w.p(x, y, 0), w.p(q, y, 0), w.p(q, y, .024), w.p(x, y, .024)], -UP, (.6, .6, .6))
                x = q
        y = t

BRICKS = [(.98, .95, .93), (.86, .82, .80), (1, .97, .94), (.78, .72, .70), (.93, .88, .86)]
def brick(M, w):
    flat(M, w)
    for s0, s1, y0, y1 in w.open:                               # soldier course over each opening, rowlock sill below
        n = round((s1 - s0 + .36) / .078); a = s0 - .18; st = (s1 - s0 + .36) / n
        for i in range(n): wbox(M, w, "clad", a + i * st + .004, a + (i + 1) * st - .004, y1 + .13, y1 + .35, 0, .016, R.choice(BRICKS), (R.random(), R.random()))
        if y0 > w.y0 + .3:
            for i in range(n): wbox(M, w, "clad", a + i * st + .004, a + (i + 1) * st - .004, y0 - .19, y0 - .1, 0, .045, R.choice(BRICKS), (R.random(), R.random()))

STONES = [(.60, .565, .51), (.53, .50, .46), (.67, .62, .54), (.46, .44, .415), (.60, .53, .44), (.555, .535, .505)]
def veneer(M, w, y0, y1, wrap=.075, open_=None):
    """Hand-set ashlar veneer: courses of uneven height, no straight joints running through."""
    keep = w.open; w.open = keep if open_ is None else open_
    sv = (w.y0, w.y1, w.gable); w.y0, w.y1, w.gable = y0, max(y1, 1e3), 0
    y = y0
    while y < y1 - .02:
        h = R.choice((.11, .15, .19, .23)); h = y1 - y if y1 - y - h < .09 else h
        for a, b in w.rowspans(y, y + h, .02):
            a -= wrap if a < .01 else 0; b += wrap if b > w.len - .01 else 0; x = a
            while x < b - .001:
                l = .16 + R.random() * .36 + h * .5; q = b if b - x - l < .13 else x + l
                rows = [(y, y + h)] if h < .18 or R.random() < .55 else [(y, y + h * .5), (y + h * .5, y + h)]
                for r0, r1 in rows: chunk(M, w, x + .005, q - .005, r0 + .005, r1 - .005, .05 + R.random() * .03)
                x = q
        y += h
    for a, b in w.rowspans(y0, y1): M["mortar"].face([w.p(a, y0, .02), w.p(b, y0, .02), w.p(b, y1, .02), w.p(a, y1, .02)], w.n)
    w.y0, w.y1, w.gable = sv; w.open = keep

def chunk(M, w, s0, s1, y0, y1, d, k=.014):
    c = R.choice(STONES); g = .9 + R.random() * .2; c = tuple(q * g for q in c); off = (R.random() * 9, R.random() * 9); P = M["stone"]
    j = lambda: (R.random() - .5) * .012
    m_ = [w.p(s0, y0, .012), w.p(s1, y0, .012), w.p(s1, y1, .012), w.p(s0, y1, .012)]
    f = [w.p(s0 + k, y0 + k, d + j()), w.p(s1 - k, y0 + k, d + j()), w.p(s1 - k, y1 - k, d + j()), w.p(s0 + k, y1 - k, d + j())]
    P.face(f, w.n, c, off)
    for i, out in enumerate((-UP, w.u, UP, -w.u)):
        q = (i + 1) % 4
        P.face([f[i], f[q], m_[q], m_[i]], out + w.n * .7, c, off)


# ---------------------------------------------------------------- openings

def room(M, w, s, y, W, H, depth=1.9, side=.45):
    """A shallow lit box behind the glass, so windows have something in them."""
    s0, s1, y0, y1, d0, d1 = s - W / 2 - side, s + W / 2 + side, max(.05, y - H / 2 - .35), y + H / 2 + .3, -.12, -.12 - depth; p = w.p; P = M["room"]
    P.face([p(s0, y0, d1), p(s1, y0, d1), p(s1, y1, d1), p(s0, y1, d1)], w.n, (.62, .57, .5))
    P.face([p(s0, y0, d0), p(s0, y0, d1), p(s0, y1, d1), p(s0, y1, d0)], w.u, (.5, .46, .4)); P.face([p(s1, y0, d0), p(s1, y0, d1), p(s1, y1, d1), p(s1, y1, d0)], -w.u, (.5, .46, .4))
    P.face([p(s0, y0, d0), p(s1, y0, d0), p(s1, y0, d1), p(s0, y0, d1)], UP, (.24, .16, .1)); P.face([p(s0, y1, d0), p(s1, y1, d0), p(s1, y1, d1), p(s0, y1, d1)], -UP, (.7, .67, .62))
    # a picture on the back wall
    q = s + (R.random() - .5) * W * .5; g = .25 + R.random() * .3
    wbox(M, w, "room", q - .3, q + .3, y - .1, y + .42, d1, d1 + .03, (g * .8, g, g * 1.1))

def curtain(M, w, s0, s1, y0, y1, d=-.2):
    n = max(6, int((s1 - s0) / .035)); P = M["curtain"]
    for i in range(n):
        a, b = lerp(s0, s1, i / n), lerp(s0, s1, (i + 1) / n); f = lambda q: d + .025 * math.sin(q * 62)
        k = .82 + .18 * math.cos(((i + .5) / n) * (s1 - s0) * 62); P.face([w.p(a, y0, f(a)), w.p(b, y0, f(b)), w.p(b, y1, f(b)), w.p(a, y1, f(a))], w.n, (k, k, k * .98))

def window(M, w, s, y, W=1.05, H=1.65, cols=2, shutters=False, units=1, full=True, frame="sash"):
    w.hole(s, y, W, H); s0, s1, y0, y1 = s - W / 2, s + W / 2, y - H / 2, y + H / 2; T = "trim"
    wbox(M, w, T, s0 - .1, s0, y0 - .02, y1, -.1, .034); wbox(M, w, T, s1, s1 + .1, y0 - .02, y1, -.1, .034)
    wbox(M, w, T, s0 - .13, s1 + .13, y1, y1 + .15, -.1, .042); wbox(M, w, T, s0 - .17, s1 + .17, y1 + .15, y1 + .19, -.02, .075)
    wbox(M, w, T, s0 - .15, s1 + .15, y0 - .065, y0 - .015, -.1, .085); wbox(M, w, T, s0 - .1, s1 + .1, y0 - .16, y0 - .065, 0, .03)
    uw = W / units
    for k in range(units):
        a, b = s0 + k * uw, s0 + (k + 1) * uw
        if k: wbox(M, w, T, a - .045, a + .045, y0, y1, -.1, .02)
        a += .045 if k else 0; b -= .045 if k < units - 1 else 0; ym = y + .02; F = frame
        for (ya, yb, d) in ((ym - .02, y1, -.055), (y0, ym + .02, -.08)):
            wbox(M, w, F, a, a + .045, ya, yb, d - .03, d); wbox(M, w, F, b - .045, b, ya, yb, d - .03, d)
            wbox(M, w, F, a, b, yb - .045, yb, d - .03, d); wbox(M, w, F, a, b, ya, ya + .055, d - .03, d)
        if full:
            for i in range(1, cols + 1): q = lerp(a, b, i / (cols + 1)); wbox(M, w, F, q - .009, q + .009, ym, y1, -.066, -.054)
            q = (ym + y1) / 2; wbox(M, w, F, a, b, q - .009, q + .009, -.066, -.054)
    M["glass"].face([w.p(s0, y0, -.07), w.p(s1, y0, -.07), w.p(s1, y1, -.07), w.p(s0, y1, -.07)], w.n)
    room(M, w, s, y, W, H)
    if full: curtain(M, w, s0 - .1, s0 + W * .2, y0 - .2, y1 + .1); curtain(M, w, s1 - W * .2, s1 + .1, y0 - .2, y1 + .1)
    if shutters:
        for q in (s0 - .37, s1 + .37):
            a, b = q - .23, q + .23; wbox(M, w, "shutter", a, a + .06, y0 - .02, y1 + .02, .022, .062); wbox(M, w, "shutter", b - .06, b, y0 - .02, y1 + .02, .022, .062)
            for r0, r1 in ((y0 - .02, y0 + .08), (y - .04, y + .04), (y1 - .06, y1 + .02)): wbox(M, w, "shutter", a + .06, b - .06, r0, r1, .022, .062)
            for lo, hi in ((y0 + .08, y - .04), (y + .04, y1 - .06)):
                n = round((hi - lo) / .062)
                for i in range(n):
                    r = lo + i * (hi - lo) / n; r1 = r + (hi - lo) / n
                    M["shutter"].face([w.p(a + .06, r, .056), w.p(b - .06, r, .056), w.p(b - .06, r1, .03), w.p(a + .06, r1, .03)], w.n)

def slider(M, w, s, W=4.5, H=2.45, y0=.06):
    w.hole(s, y0 + H / 2, W, H); s0, s1, y1 = s - W / 2, s + W / 2, y0 + H; T, F = "trim", "black"
    wbox(M, w, T, s0 - .13, s0, 0, y1, -.12, .036); wbox(M, w, T, s1, s1 + .13, 0, y1, -.12, .036)
    wbox(M, w, T, s0 - .16, s1 + .16, y1, y1 + .2, -.12, .045); wbox(M, w, T, s0 - .21, s1 + .21, y1 + .2, y1 + .25, -.02, .1)
    n = 3; pw = W / n
    for i in range(n):
        d = -.06 if i % 2 else -.1; a, b = s0 + i * pw - (.03 if i else 0), s0 + (i + 1) * pw + (.03 if i < n - 1 else 0)
        for q in ((a, a + .065, y0, y1), (b - .065, b, y0, y1), (a, b, y1 - .07, y1), (a, b, y0, y0 + .1)): wbox(M, w, F, *q, d - .035, d)
        M["glass"].face([w.p(a, y0, d - .02), w.p(b, y0, d - .02), w.p(b, y1, d - .02), w.p(a, y1, d - .02)], w.n)
    wbox(M, w, F, s0 + pw - .02, s0 + pw + .0, .95, 1.25, -.06, -.02)
    wbox(M, w, "concrete", s0 - .05, s1 + .05, 0, y0, -.15, .06)
    room(M, w, s, y0 + H / 2, W, H, 3.6, .3)
    curtain(M, w, s0 - .1, s0 + .42, y0 + .02, y1 + .1); curtain(M, w, s1 - .42, s1 + .1, y0 + .02, y1 + .1)
    # sofa back, table and pendants seen through the glass
    c = (.34, .33, .31); wbox(M, w, "room", s - 1.3, s + .5, y0, y0 + .48, -2.4, -1.5, c); wbox(M, w, "room", s - 1.3, s + .5, y0 + .4, y0 + .85, -1.68, -1.5, c)
    for q in (s + 1.0, s + 1.6): wbox(M, w, "lamp", q - .1, q + .1, y1 - .55, y1 - .35, -2.6, -2.4); wbox(M, w, "black", q - .008, q + .008, y1 - .35, y1 + .25, -2.51, -2.49)

def panel_door(M, w, s, y0, W=1.0, H=2.15):
    side = .32; tw = W + 2 * side + .16; w.hole(s, y0 + (H + .3) / 2, tw, H + .3); a, b = s - tw / 2, s + tw / 2; y1 = y0 + H; T = "trim"
    wbox(M, w, T, a - .14, a, y0, y1 + .3, -.1, .045); wbox(M, w, T, b, b + .14, y0, y1 + .3, -.1, .045)
    wbox(M, w, T, a - .18, b + .18, y1 + .3, y1 + .52, -.1, .06); wbox(M, w, T, a - .24, b + .24, y1 + .52, y1 + .58, -.02, .13)
    wbox(M, w, T, a, b, y1, y1 + .06, -.1, .01)
    for q in (s - W / 2 - .04, s + W / 2 + .04): wbox(M, w, T, q - .04, q + .04, y0, y1, -.1, .01)
    M["glass"].face([w.p(a, y1 + .06, -.06), w.p(b, y1 + .06, -.06), w.p(b, y1 + .3, -.06), w.p(a, y1 + .3, -.06)], w.n)
    for q in (a + side / 2, b - side / 2):
        wbox(M, w, T, q - side / 2, q + side / 2, y0, y0 + .55, -.09, -.03); M["glass"].face([w.p(q - side / 2, y0 + .55, -.06), w.p(q + side / 2, y0 + .55, -.06), w.p(q + side / 2, y1, -.06), w.p(q - side / 2, y1, -.06)], w.n)
        for k in (1, 2, 3): r = lerp(y0 + .55, y1, k / 4); wbox(M, w, T, q - side / 2, q + side / 2, r - .012, r + .012, -.07, -.04)
    d0, d1 = s - W / 2, s + W / 2; D = "door"
    for q in ((d0, d0 + .13, y0, y1), (d1 - .13, d1, y0, y1), (d0, d1, y0, y0 + .22), (d0, d1, y1 - .13, y1), (d0, d1, y0 + .92, y0 + 1.06), (s - .05, s + .05, y0 + .2, y0 + .95)): wbox(M, w, D, *q, -.09, -.02)
    wbox(M, w, D, d0, d1, y0, y0 + 1.0, -.09, -.05); M["glass"].face([w.p(d0, y0 + 1.06, -.05), w.p(d1, y0 + 1.06, -.05), w.p(d1, y1 - .1, -.05), w.p(d0, y1 - .1, -.05)], w.n)
    for q in (s - .13, s + .13): wbox(M, w, D, q - .012, q + .012, y0 + 1.0, y1 - .1, -.06, -.03)
    wbox(M, w, D, d0, d1, y0 + 1.5, y0 + 1.524, -.06, -.03)
    M.tube("metal", [w.p(d1 - .065, y0 + .82, .02), w.p(d1 - .065, y0 + 1.2, .02)], .011); room(M, w, s, y0 + 1.2, tw, 2.2, 2.4)

def carriage_door(M, w, s, W=2.75, H=2.3):
    w.hole(s, H / 2, W, H); s0, s1 = s - W / 2, s + W / 2; T, D = "trim", "garage"
    wbox(M, w, T, s0 - .16, s0, 0, H, -.12, .04); wbox(M, w, T, s1, s1 + .16, 0, H, -.12, .04); wbox(M, w, T, s0 - .2, s1 + .2, H, H + .22, -.12, .05)
    n = 26
    for i in range(n):                                            # tongue and groove boards
        a = s0 + i * W / n; k = .86 + R.random() * .24; wbox(M, w, D, a + .003, a + W / n - .003, 0, H, -.12, -.075, (k, k, k), (R.random() * 7, R.random() * 7))
    for h in range(2):
        a, b = s0 + h * W / 2 + .012, s0 + (h + 1) * W / 2 - .012; t = .13; c = (.95, .95, .95); o = lambda: (R.random() * 7, R.random() * 7)
        for q in ((a, a + t, 0, H), (b - t, b, 0, H), (a + t, b - t, 0, t + .05), (a + t, b - t, H - t, H), (a + t, b - t, 1.42, 1.42 + t)): wbox(M, w, D, *q, -.08, -.03, c, o())
        x0, x1 = (a + t, b - t) if h else (b - t, a + t)         # brace
        M.beam(D, w.p(x0, t + .09, -.055), w.p(x1, 1.38, -.055), .035, .12, c)
        M["glass"].face([w.p(a + t, 1.55, -.07), w.p(b - t, 1.55, -.07), w.p(b - t, H - t, -.07), w.p(a + t, H - t, -.07)], w.n)
        M["room"].face([w.p(a, 1.45, -.118), w.p(b, 1.45, -.118), w.p(b, H, -.118), w.p(a, H, -.118)], w.n, (.12, .11, .1))
        for k in (1, 2): q = lerp(a + t, b - t, k / 3); wbox(M, w, D, q - .012, q + .012, 1.55, H - t, -.07, -.045)
        wbox(M, w, "black", *( (a + .02, a + .62) if not h else (b - .62, b - .02)), .28, .325, -.03, -.022); wbox(M, w, "black", *((a + .02, a + .62) if not h else (b - .62, b - .02)), 1.32, 1.365, -.03, -.022)
        q = b - .06 if not h else a + .06; M.tube("black", [w.p(q, .95, -.028), w.p(q, .97, .015), w.p(q, 1.2, .015), w.p(q, 1.22, -.028)], .012, 6)

def lantern(M, w, s, y, k=1.0):
    p = lambda ds, dy, d: (s + ds * k, y + dy * k, d * k)
    def b(m, s0, s1, y0, y1, d0, d1): wbox(M, w, m, s + s0 * k, s + s1 * k, y + y0 * k, y + y1 * k, d0 * k, d1 * k, back=True)
    b("black", -.06, .06, -.05, .17, 0, .02); b("black", -.012, .012, .08, .1, .02, .14)
    b("black", -.08, .08, .1, .115, .05, .21); b("black", -.065, .065, .115, .15, .065, .195); b("black", -.075, .075, -.2, -.185, .055, .205)
    for i in (-1, 1):
        for d in (.06, .2): b("black", i * .072 - .006, i * .072 + .006, -.19, .1, d - .006, d + .006)
    b("lamp", -.045, .045, -.17, .07, .085, .175)


# ---------------------------------------------------------------- roofs

def gable_roof(M, c, span, length, eave, rise, axis, over=.5, rake=.42, detail=True, cuts=(), th=.2, gutters=True, ends=(True, True), mat="roof"):
    """Ridge along `axis` ('x' or 'z'). cuts: (side, s0, s1) where the eave stops at the wall for a cross gable."""
    A = V((1, 0, 0)) if axis == "x" else V((0, 0, 1)); B = V((0, 0, 1)) if axis == "x" else V((1, 0, 0)); O = V((c[0], 0, c[1]))
    half, k = span / 2, rise / (span / 2); L = length / 2 + rake; full = math.hypot(half + over, (half + over) * k); wallt = math.hypot(over, over * k)
    for side in (-1, 1):
        d = (-B * side + UP * k).normalized(); n = (B * side * k + UP).normalized(); e0 = O + B * side * (half + over) + UP * (eave - over * k)
        P = lambda s, t, h=0.0: e0 + A * s + d * t + n * h
        mine = [(a, b) for sd, a, b in cuts if sd == side]
        # deck: fascia, soffit and rake boards in trim color
        spans, q = [], -L
        for a, b in sorted(mine): spans.append((q, a, 0)); spans.append((a, b, wallt)); q = b
        spans.append((q, L, 0))
        for a, b, t0 in spans:
            T = M["trim"]
            T.face([P(a, t0, -.02), P(b, t0, -.02), P(b, t0, -th), P(a, t0, -th)], B * side); T.face([P(a, t0, -th), P(b, t0, -th), P(b, full, -th), P(a, full, -th)], -n)
            T.face([P(a, t0), P(a, full), P(a, full, -th), P(a, t0, -th)], -A); T.face([P(b, t0), P(b, full), P(b, full, -th), P(b, t0, -th)], A)
            if not detail: M[mat].face([P(a, t0), P(b, t0), P(b, full), P(a, full)], n, (.8, .8, .8), axis=A)
            else: M["mortar"].face([P(a, t0, -.004), P(b, t0, -.004), P(b, full, -.004), P(a, full, -.004)], n)
        for a, sg in ((-L, -1), (L, 1)):                          # crown on the rake
            q0, q1 = P(a + sg * .015, 0, -.035), P(a + sg * .015, full, -.035); M.beam("trim", q0, q1, .05, .09, up=n)
        if detail:
            far = detail == "far"; e = .3 if far else .145; rows = int(full / e) + 1
            for r in range(rows):
                t0, t1 = r * e, min(full + .01, (r + 1) * e + .03); s = -L - R.random() * .2
                while s < L:
                    l = .7 + R.random() * 1.1 if far else .17 + R.random() * .24; a, b = max(-L - .02, s), min(L + .02, s + l - .004); s += l
                    m = (a + b) / 2; lo = next((wallt for p, q in mine if p < m < q), 0)
                    if t0 < lo - .05 or b - a < .02: continue
                    g = .86 + R.random() * .16 if far else .72 + R.random() * .42; warm = R.random() * .05; c_ = (g + warm, g, g - warm); h = .014 + R.random() * .007; o = (R.random() * 6, R.random() * 6)
                    M[mat].face([P(a, t0, h), P(b, t0, h), P(b, t1, .003), P(a, t1, .003)], n, c_, o, axis=A); M[mat].face([P(a, t0, h), P(b, t0, h), P(b, t0, -.004), P(a, t0, -.004)], B * side, tuple(q * .5 for q in c_), o)
        if gutters:
            for a, b, t0 in spans:
                if t0: continue
                p0, p1 = P(a + .02, 0, -.09) + B * side * .062, P(b - .02, 0, -.09) + B * side * .062; M.beam("trim", p0, p1, .12, .11)
    ridge = O + UP * (eave + rise + .02)
    if detail:
        n = int(2 * L / (1.2 if far else .24))
        for i in range(n):
            a, b = -L + i * 2 * L / n, -L + (i + 1) * 2 * L / n + .02
            for sd in (-1, 1):
                g = .75 + R.random() * .3; w_ = B * sd * .15 - UP * .15 * k
                M[mat].face([ridge + A * a + UP * .012, ridge + A * b + UP * .002, ridge + A * b + w_, ridge + A * a + w_ + UP * .008], B * sd * k + UP, (g, g, g), (R.random() * 5, R.random() * 5), axis=A)
    return k

def bracket(M, w, s, y, d=.4, m="trim"):
    M.beam(m, w.p(s, y, .05), w.p(s, y, d), .09, .09); M.beam(m, w.p(s, y + .02, .05), w.p(s, y - d * 1.05, .05), .09, .09, up=w.n); M.beam(m, w.p(s, y - d * .9, .06), w.p(s, y - .02, d * .92), .07, .07)

def seam_roof(M, a, b, n, seams, th=.05):
    """Standing-seam metal: a = low corners (left, right), b = high corners."""
    a0, a1, b0, b1 = map(V, (*a, *b)); n = V(n).normalized()
    for f, o in (([a0, a1, b1, b0], n), ([p - n * th for p in (a0, a1, b1, b0)], -n), ([a0, a1, a1 - n * th, a0 - n * th], a0 - b0), ([a0, b0, b0 - n * th, a0 - n * th], a0 - a1), ([a1, b1, b1 - n * th, a1 - n * th], a1 - a0)): M["seam"].face(f, o)
    for i in range(seams + 1): t = i / seams; M.beam("seam", a0.lerp(a1, t) + n * .014, b0.lerp(b1, t) + n * .014, .014, .03, up=n)

def downspout(M, x, z, y1, out):
    o = V((out[0], 0, out[1])); c = V((x, 0, z)); M.beam("trim", c + o * .45 + UP * (y1 - .12), c + o * .07 + UP * (y1 - .5), .075, .06); M.beam("trim", c + o * .07 + UP * (y1 - .48), c + o * .07 + UP * .22, .08, .06, up=o); M.beam("trim", c + o * .07 + UP * .24, c + o * .42 + UP * .1, .08, .06)


# ---------------------------------------------------------------- the home

def home():
    M = Model(); X0, X1, Z = -5, 8, 5; H = 6.0; G0, G1, GZ0, GZ1, GH = -12.6, -5, -4, 6.2, 3.4; WT = .9
    back, front = Wall((X1, -Z), (X0, -Z), (0, -1), 0, H), Wall((X0, Z), (X1, Z), (0, 1), 0, H)
    right, left = Wall((X1, Z), (X1, -Z), (1, 0), 0, H, 3.1), Wall((X0, -Z), (X0, Z), (-1, 0), 0, H, 3.1)
    gf, gb = Wall((G0, GZ1), (G1, GZ1), (0, 1), 0, GH, 2.6), Wall((G1, GZ0), (G0, GZ0), (0, -1), 0, GH, 2.6)
    gl, gr = Wall((G0, GZ0), (G0, GZ1), (-1, 0), 0, GH), Wall((G1, GZ1), (G1, Z), (1, 0), 0, GH)
    bx = lambda x: X1 - x; fx = lambda x: x - X0
    # openings
    slider(M, back, bx(2.5)); window(M, back, bx(-2.9), 1.72, 1.7, 1.45, units=2); window(M, back, bx(6.6), 1.75)
    window(M, back, bx(2.5), 4.55, 2.5, 1.75, units=2); window(M, back, bx(-2.9), 4.5); window(M, back, bx(6.6), 4.5)
    panel_door(M, front, fx(3), .24); window(M, front, fx(-2.4), 1.8, 1.9, 1.7, units=2, shutters=True); window(M, front, fx(6.75), 1.8, shutters=True)
    window(M, front, fx(-2.4), 4.55, 1.9, 1.6, units=2, shutters=True); window(M, front, fx(3), 4.5, shutters=True); window(M, front, fx(6.75), 4.5, shutters=True)
    window(M, right, 2.4, 1.8); window(M, right, 2.4, 4.5); window(M, right, 8.2, 4.5); window(M, right, 8.2, 1.8)
    window(M, left, 7.0 - 5 + 5.6, 4.9, .9, 1.1)
    gx = lambda x: x - G0
    carriage_door(M, gf, gx(-10.65)); carriage_door(M, gf, gx(-6.95)); window(M, gl, 6, 2.0, 1.0, 1.3); window(M, gl, 3, 2.0, 1.0, 1.3); window(M, gb, 3.8, 2.0, 1.7, 1.3, units=2)
    # cross gables standing on the wall plane, front and back
    bgw, fgw = 5.4, 4.6
    bg = Wall((2.5 + bgw / 2, -Z), (2.5 - bgw / 2, -Z), (0, -1), H, H + .35, 2.1); fg = Wall((-2.4 - fgw / 2, Z), (-2.4 + fgw / 2, Z), (0, 1), H, H + .35, 1.8)
    walls = [back, front, right, left, gf, gb, gl, gr]
    # stone water table with a sloped cap
    for w in walls:
        veneer(M, w, 0, WT)
        for a, b in w.rowspans(WT - .02, WT + .02, .1): wbox(M, w, "cap", a - (.1 if a < .01 else 0), b + (.1 if b > w.len - .01 else 0), WT, WT + .06, -.02, .115)
    # belly band, corner boards, frieze
    for w in (back, front, right, left):
        for a, b in w.rowspans(3.02, 3.2, .1): wbox(M, w, "trim", a - .03, b + .03, 3.02, 3.2, 0, .035); wbox(M, w, "trim", a - .05, b + .05, 3.2, 3.235, 0, .065)
        for s in (.0, w.len): wbox(M, w, "trim", max(-.034, s - .13), min(w.len + .034, s + .13), WT + .06, H, 0, .034)
    for w in (back, front): wbox(M, w, "trim", 0, w.len, H - .34, H - .12, 0, .034)
    for w in (gf, gb, gl):
        for s in (.0, w.len): wbox(M, w, "trim", max(-.034, s - .12), min(w.len + .034, s + .12), WT + .06, GH, 0, .034)
    # roofs
    kx = (X0 + X1) / 2
    gable_roof(M, (kx, 0), 10, 13, H, 3.1, "x", cuts=[(-1, 2.5 - bgw / 2 - kx - .3, 2.5 + bgw / 2 - kx + .3), (1, -2.4 - fgw / 2 - kx - .3, -2.4 + fgw / 2 - kx + .3)])
    gable_roof(M, (2.5, -Z + 2.2), bgw, 4.4, H + .35, 2.1, "z", over=.4, rake=.45, gutters=False); gable_roof(M, (-2.4, Z - 2.0), fgw, 4.0, H + .35, 1.8, "z", over=.4, rake=.45, gutters=False)
    gable_roof(M, ((G0 + G1) / 2, (GZ0 + GZ1) / 2), 7.6, 10.2, GH, 2.6, "z")
    for w, hh in ((bg, 2.1), (fg, 1.8), (gf, 2.6)):
        for s in (.12, w.len / 2, w.len - .12): bracket(M, w, s, (w.top(s) if s != w.len / 2 else w.y1 + hh) - (.2 if s != w.len / 2 else .32))
    def vent(w, s, y, W, Hh):
        wbox(M, w, "trim", s - W / 2 - .09, s + W / 2 + .09, y - Hh / 2 - .09, y + Hh / 2 + .09, 0, .035); n = round(Hh / .07)
        for i in range(n): r = y - Hh / 2 + i * Hh / n; M["trim"].face([w.p(s - W / 2, r, .075), w.p(s + W / 2, r, .075), w.p(s + W / 2, r + Hh / n, .037), w.p(s - W / 2, r + Hh / n, .037)], w.n, (.86, .86, .86))
    vent(gf, 3.8, GH + 1.05, .7, .95); vent(bg, bgw / 2, H + 1.15, .55, .7); vent(fg, fgw / 2, H + 1.0, .5, .6); vent(right, 5, H + 1.7, .6, .8)
    # bracketed metal roof over the garage doors
    y = 2.72; seam_roof(M, ((G0 + .25, y, GZ1 + .72), (G1 - .25, y, GZ1 + .72)), ((G0 + .25, y + .36, GZ1), (G1 - .25, y + .36, GZ1)), (0, .72, .36), 17)
    for x in (-12.25, -8.8, -5.35): bracket(M, gf, gx(x), y - .1, .6)
    # porch: piers, tapered posts, beam, gable in seam metal
    px, pw, pz = 3, 5.2, 7.55
    M.box("concrete", (px - pw / 2, 0, Z), (px + pw / 2, .24, 7.6)); M.box("concrete", (px - 1.15, 0, 7.6), (px + 1.15, .12, 7.62))
    for i in range(21): a = px - pw / 2 + .02 + i * (pw - .04) / 21; M.box("trim", (a, 2.86, Z + .02), (a + (pw - .04) / 21 - .008, 2.88, 7.3), (.94, .94, .94))
    for x in (px - 2.3, px + 2.3):
        z = 7.25; b = .29
        for w in (Wall((x - b, z + b), (x + b, z + b), (0, 1), .24, 1.2), Wall((x + b, z - b), (x - b, z - b), (0, -1), .24, 1.2), Wall((x + b, z + b), (x + b, z - b), (1, 0), .24, 1.2), Wall((x - b, z - b), (x - b, z + b), (-1, 0), .24, 1.2)): veneer(M, w, .24, 1.15, .045)
        M.box("cap", (x - .4, 1.15, z - .4), (x + .4, 1.23, z + .4)); M.box("trim", (x - .21, 1.23, z - .21), (x + .21, 1.33, z + .21)); M.box("trim", (x - .19, 2.62, z - .19), (x + .19, 2.7, z + .19))
        lo, hi = [(x + i * .165, 1.33, z + j * .165) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(x + i * .115, 2.62, z + j * .115) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for i, o in enumerate(((0, 0, -1), (1, 0, 0), (0, 0, 1), (-1, 0, 0))): j = (i + 1) % 4; M["trim"].face([lo[i], lo[j], hi[j], hi[i]], o)
        M.box("trim", (x - .12, 2.7, Z), (x + .12, 2.98, 7.3))
    M.box("trim", (px - 2.55, 2.7, 7.12), (px + 2.55, 2.98, 7.38))
    pg = Wall((px - pw / 2, 7.3), (px + pw / 2, 7.3), (0, 1), 2.98, 2.98, 1.05); flat(M, pg, "trim"); battens_trim = [wbox(M, pg, "trim", s - .02, s + .02, 2.98, pg.top(s), 0, .02) for s in [i * pw / 13 for i in range(1, 13)]]
    e, k = .35, 1.05 / (pw / 2)
    for sd in (-1, 1):
        lo_, hi_ = px + sd * (pw / 2 + e), px; yl, yh = 2.98 - e * k + .06, 2.98 + 1.05 + .06
        seam_roof(M, ((lo_, yl, Z), (lo_, yl, 7.75)), ((hi_, yh, Z), (hi_, yh, 7.75)), (sd * k, 1, 0), 7, .09)
    M.beam("seam", (px, 2.98 + 1.05 + .08, Z), (px, 2.98 + 1.05 + .08, 7.77), .16, .03)
    M.box("black", (px - .008, 2.5, 6.4), (px + .008, 2.86, 6.416)); M.box("black", (px - .13, 2.42, 6.28), (px + .13, 2.46, 6.54)); M.box("lamp", (px - .09, 2.12, 6.32), (px + .09, 2.42, 6.5)); M.box("black", (px - .13, 2.09, 6.28), (px + .13, 2.12, 6.54))
    for x in (-12.28, -8.8, -5.32): lantern(M, gf, gx(x), 2.1, 1.25)
    for x in (-.15, 5.15): lantern(M, back, bx(x), 2.05, 1.35)
    lantern(M, front, fx(1.55), 2.0); lantern(M, front, fx(4.45), 2.0)
    # chimney
    cx, cz, ch = X1 + .55, -.8, 9.9
    for (hx, hz, y0, y1) in ((.62, .95, 0, 3.4), (.62, .72, 3.4, ch)):
        for w in (Wall((cx - hx, cz + hz), (cx + hx, cz + hz), (0, 1), y0, y1), Wall((cx + hx, cz - hz), (cx - hx, cz - hz), (0, -1), y0, y1), Wall((cx + hx, cz + hz), (cx + hx, cz - hz), (1, 0), y0, y1), Wall((cx - hx, cz - hz), (cx - hx, cz + hz), (-1, 0), y0, y1)):
            if not (w.n.x < -.5 and y1 < 5): veneer(M, w, y0, y1, .05)
    M.box("cap", (cx - .72, 3.4, cz - 1.05), (cx + .72, 3.5, cz + 1.05)); M.box("cap", (cx - .82, ch, cz - .92), (cx + .82, ch + .12, cz + .92))
    for z in (-.38, .38): M.tube("clay", [(cx, ch + .1, cz + z), (cx, ch + .5, cz + z), (cx, ch + .52, cz + z)], .15, 14); M.tube("clay", [(cx, ch + .44, cz + z), (cx, ch + .53, cz + z)], .18, 14)
    for x, z, o in ((X1 - .2, -Z, (0, -1)), (X0 + .2, -Z, (0, -1)), (X1 - .2, Z, (0, 1)), (-.02, -Z, (0, -1))): downspout(M, x, z, H - .3, o)
    downspout(M, G0, GZ0 + .3, GH - .3, (-1, 0)); downspout(M, G0, GZ1 - .3, GH - .3, (-1, 0))
    # condenser beside the garage
    M.box("metal", (-14, .1, -2.4), (-13.2, .95, -1.6), (.62, .62, .6)); M.box("concrete", (-14.1, 0, -2.5), (-13.1, .1, -1.5))
    for i in range(13): M.box("metal", (-14.01, .16 + i * .06, -2.41), (-13.19, .175 + i * .06, -1.59), (.4, .4, .4))
    M.export("house")
    for name, fn in (("white", battens), ("sage", laps), ("brick", brick)):
        C = Model(); R.seed(5)
        for w in walls:
            keep = w.y0; w.y0 = WT + .05; fn(C, w); w.y0 = keep
        for w in (bg, fg): fn(C, w)
        C.export("clad_" + name)


# ---------------------------------------------------------------- the street

def neighbor(name, W, D, H, rise, fn, garage, seed, porch):
    """Same parts, fewer of them: seen from across the lawn."""
    R.seed(seed); M = Model(); x0, x1, z = -W / 2, W / 2, D / 2
    f, b = Wall((x0, z), (x1, z), (0, 1), 0, H), Wall((x1, -z), (x0, -z), (0, -1), 0, H); r, l = Wall((x1, z), (x1, -z), (1, 0), 0, H, rise), Wall((x0, -z), (x0, z), (-1, 0), 0, H, rise)
    kw = dict(full=False)
    for w in (f, b):
        for k in ((.16, .5, .84) if W > 11 else (.22, .78)):
            s = w.len * k; window(M, w, s, H - 1.45, 1.1, 1.5, shutters=w is f, **kw)
            if w is b or abs(k - .5) > .1: window(M, w, s, 1.75, 1.1, 1.6, shutters=w is f, **kw)
    for w in (r, l): window(M, w, w.len * .3, 1.8, **kw); window(M, w, w.len * .7, H - 1.45, **kw)
    panel_door(M, f, W / 2, .15)
    if garage:
        g = Wall((x0 - 6.4, z - .8), (x0, z - .8), (0, 1), 0, 3, 2); carriage_door(M, g, 1.75, 2.5); carriage_door(M, g, 4.65, 2.5)
        gs = [g, Wall((x0, -z + 1), (x0 - 6.4, -z + 1), (0, -1), 0, 3, 2), Wall((x0 - 6.4, -z + 1), (x0 - 6.4, z - .8), (-1, 0), 0, 3)]; window(M, gs[1], 3.2, 1.8, 1.7, 1.2, units=2, **kw)
        gable_roof(M, (x0 - 3.2, .1), 6.4, D - 1.8, 3, 2, "z", detail="far")
    else: gs = []
    for w in (f, b, r, l, *gs):
        fn(M, w)
        for s in (0, w.len): wbox(M, w, "trim", max(-.03, s - .12), min(w.len + .03, s + .12), 0, w.y1, 0, .034)
    gable_roof(M, (0, 0), D, W, H, rise, "x", detail="far")
    if porch:
        M.box("concrete", (-W * .32, 0, z), (W * .32, .15, z + 2)); seam_roof(M, ((-W * .34, 2.75, z + 2.2), (W * .34, 2.75, z + 2.2)), ((-W * .34, 3.4, z), (W * .34, 3.4, z)), (0, 1, .3), 16)
        for k in (-1, -.36, .36, 1): x = k * W * .31; M.box("trim", (x - .1, .15, z + 1.75), (x + .1, 2.75, z + 1.95))
        M.box("trim", (-W * .33, 2.55, z + 1.74), (W * .33, 2.76, z + 1.96))
    M.box("clad", (x1 + .05, 0, -.7), (x1 + 1, H + rise + .8, .7), (.9, .86, .84)) if fn is brick else None
    M.export(name)


if __name__ == "__main__":
    home()
    neighbor("neighbor_a", 13, 9.5, 5.7, 2.9, brick, False, 3, True)
    neighbor("neighbor_b", 11, 9, 5.6, 3.3, laps, True, 8, False)
