"""Tabletop film camera for the media stop in the practice walkthrough."""

from math import cos, pi, sin, tau

import bpy
from mathutils import Vector


def camera_model(x, y, z):
    """Build one mesh, in millimetres locally, with its feet on the supplied surface."""
    materials, vertices, faces, finishes = [], [], [], []

    def finish(name, color, roughness, metallic):
        mat = bpy.data.materials.new("Cinema / " + name)
        mat.use_nodes = True
        node = mat.node_tree.nodes.get("Principled BSDF")
        node.inputs["Base Color"].default_value = (*color, 1)
        node.inputs["Roughness"].default_value = roughness
        node.inputs["Metallic"].default_value = metallic
        materials.append(mat)
        return len(materials) - 1

    enamel = finish("Graphite", (0.023, 0.029, 0.037), 0.29, 0.63)
    leather = finish("Leatherette", (0.012, 0.016, 0.02), 0.55, 0.08)
    rubber = finish("Ebonite", (0.006, 0.008, 0.012), 0.38, 0.12)
    brass = finish("Champagne", (0.79, 0.52, 0.24), 0.26, 0.89)
    satin = finish("Satin alloy", (0.34, 0.255, 0.15), 0.33, 0.88)
    glass = finish("Coated optic", (0.009, 0.051, 0.067), 0.075, 0.4)

    def loop(points):
        start = len(vertices)
        vertices.extend(points)
        return list(range(start, len(vertices)))

    def face(ids, mat, smooth=False):
        faces.append(ids)
        finishes.append((mat, smooth))

    def bridge(a, b, mat, smooth=False):
        for i in range(len(a)):
            face((a[i - 1], a[i], b[i], b[i - 1]), mat, smooth)

    # Each lathe profile is a series of (axial distance, radius) pairs.
    def turn(origin, axis, profile, mat, n=56, knurl=False, hollow=False):
        c, w = Vector(origin), Vector(axis).normalized()
        u = Vector((0, 0, 1) if abs(w.z) < 0.95 else (0, 1, 0)).cross(w).normalized()
        v = w.cross(u)
        rays = [u * cos(i * tau / n) + v * sin(i * tau / n) for i in range(n)]
        previous = None
        for distance, radius in profile:
            center = c + w * distance
            ring = loop(center + ray * (radius - (i % 2 if knurl else 0)) for i, ray in enumerate(rays))
            if previous is None:
                first = ring
            else:
                bridge(previous, ring, mat, not knurl)
            previous = ring
        if hollow:
            bridge(previous, first, mat)
        else:
            face(first[::-1], mat)
            face(previous, mat)

    def drum(c, axis, radius, depth, mat, n=40):
        turn(c, axis, [(-depth / 2, radius), (depth / 2, radius)], mat, n)

    def case(center, width, depth, height, radius, mat):
        # Cast corners and a small chamfer to catch the window light.
        cx, cy, cz = center
        half = depth / 2
        bevel = min(1.4, half * 0.45, radius / 2)
        outlines = []
        for dy, inset in [(-half, bevel), (-half + bevel, 0), (half - bevel, 0), (half, bevel)]:
            points = []
            for k in range(4):
                ox = (width / 2 - radius) * (1 if k in (0, 3) else -1)
                oz = (height / 2 - radius) * (1 if k < 2 else -1)
                for i in range(7):
                    angle = (k + i / 6) * pi / 2
                    r = radius - inset
                    points.append((cx + ox + r * cos(angle), cy + dy, cz + oz + r * sin(angle)))
            outlines.append(loop(points))
        face(outlines[0], mat)
        for a, b in zip(outlines, outlines[1:]):
            bridge(b, a, mat)
        face(outlines[-1][::-1], mat)

    def flange(cx, cy, cz, phase):
        # Construct each sector around a genuine round opening. This keeps
        # the windows transparent from oblique angles without boolean modifiers.
        for i in range(6):
            angle = phase + i * tau / 6
            ca, sa = cos(angle), sin(angle)
            rim = []
            for j in range(12):
                t = (j / 12 - 0.5) * pi / 3
                rim.append((72 * cos(t), 72 * sin(t)))
            for j in range(8):
                r = 72 - 56 * j / 8
                rim.append((r * cos(pi / 6), r * sin(pi / 6)))
            for j in range(12):
                t = (0.5 - j / 12) * pi / 3
                rim.append((16 * cos(t), 16 * sin(t)))
            for j in range(8):
                r = 16 + 56 * j / 8
                rim.append((r * cos(pi / 6), -r * sin(pi / 6)))

            def outline(dy, cutout=None):
                points = []
                for r, s in rim:
                    if cutout:
                        scale = cutout / ((r - 44) ** 2 + s**2) ** 0.5
                        r, s = 44 + scale * (r - 44), scale * s
                    points.append((cx + r * ca - s * sa, cy + dy, cz + r * sa + s * ca))
                return loop(points)

            front, back = outline(-1.5), outline(1.5)
            lip, inner, outer = outline(-1.5, 17.8), outline(-0.6, 17), outline(1.5, 17)
            bridge(front, lip, enamel)
            bridge(lip, inner, brass, True)
            bridge(inner, outer, satin, True)
            bridge(outer, back, enamel)
            # The neighboring sector already touches each radial boundary.
            for j in (*range(12), *range(20, 32)):
                face((back[j], back[j + 1], front[j + 1], front[j]), satin, True)

    up, side, lens = (0, 0, 1), (0, -1, 0), (-1, 0, 0)
    # Low three-point mount with telescopic legs and rubber pads.
    for i in range(3):
        angle = -pi / 3 + i * tau / 3
        radial = Vector((cos(angle), sin(angle), 0))
        foot = radial * 109 + Vector((12, 0, 6))
        shoulder = radial * 21 + Vector((12, 0, 95))
        line = shoulder - foot
        length = line.length
        drum(foot, up, 13, 12, rubber)
        drum(foot + Vector((0, 0, 6)), up, 10, 3, satin)
        turn(foot, line, [(0, 6), (length, 6)], satin, 24)
        turn(foot, line, [(35, 8), (39, 10), (length, 10)], enamel, 32)
        drum(foot + line.normalized() * 42, line, 10.6, 5, brass)
    drum((12, 0, 95), up, 32, 20, enamel)
    drum((12, 0, 106), up, 33, 4, brass)
    drum((12, 0, 113), up, 27, 12, rubber)
    case((12, 0, 122), 110, 72, 11, 4, satin)

    # Magazine body, access door, winding dial, crank and rear finder.
    case((12, 0, 189), 194, 84, 128, 15, enamel)
    case((12, -42, 189), 180, 4, 113, 11, satin)
    case((12, -44, 189), 176, 4, 109, 10, leather)
    for dx in (-66, 90):
        for dz in (145, 232):
            drum((dx, -46, dz), side, 2.4, 2, brass, 16)
    for r, dy, d, material in [(34, -47, 4, satin), (31, -50, 6, enamel), (18, -53, 3, brass)]:
        drum((19, dy, 190), side, r, d, material, 64)
    case((40, -56, 190), 57, 5, 13, 6, satin)
    drum((19, -59, 190), side, 6, 3, enamel)
    drum((62, -66, 190), side, 7, 20, rubber)
    drum((-47, -49, 189), side, 15, 7, brass)
    drum((-47, -54, 189), side, 12, 6, enamel)
    turn((106, 0, 226), (1, 0, 0), [(0, 15), (20, 15), (30, 21), (38, 21)], rubber)
    drum((122, 0, 226), lens, 16, 4, brass)

    # Two offset open-spoke reels, front and back plates separated by the
    # width of the film. The brass hubs carry the weight on the supports.
    for cx, phase in [(-63, 0.14), (87, 0.57)]:
        case((cx, 0, 282), 22, 17, 84, 8, satin)
        for cy in (-17, 17):
            flange(cx, cy, 323, phase)
        drum((cx, 0, 323), side, 18, 39, satin)
        drum((cx, -20, 323), side, 13, 4, brass)
        drum((cx, -23, 323), side, 8, 5, enamel)
        drum((cx, -26, 323), side, 3.6, 3, brass)

    # Prime lens. The recessed convex glass reflects the actual room.
    front = (-83, 0, 189)
    turn(front, lens, [(0, 41), (11, 41), (14, 35), (79, 35), (84, 39)], enamel)
    for dist, radius, depth, material in [
        (8, 42, 5, brass),
        (18, 38, 5, satin),
        (37, 37, 2, brass),
        (48, 36, 3, satin),
        (74, 38, 4, brass),
        (82, 40, 3, satin),
    ]:
        drum((-83 - dist, 0, 189), lens, radius, depth, material, 64)
    for start, end in [(22, 34), (52, 71)]:
        turn(front, lens, [(start, 39), (end, 39)], rubber, 144, True)
    turn(
        front, lens, [(83, 39), (108, 50), (114, 50), (114, 46), (90, 35), (83, 35)], enamel, 80, hollow=True
    )
    turn(
        front,
        lens,
        [(110, 50), (111, 50.6), (113, 50.6), (114, 50), (114, 49), (110, 49)],
        brass,
        80,
        hollow=True,
    )
    drum((-172, 0, 189), lens, 35.2, 4, rubber, 72)
    turn(front, lens, [(90, 34), (92, 34), (92, 31), (90, 31)], satin, 72, hollow=True)
    turn(front, lens, [(90, 31), (92, 27), (94, 21), (95, 15), (95.8, 8), (96, 2)], glass, 72)

    mesh = bpy.data.meshes.new("Tabletop film camera")
    mesh.from_pydata([tuple(0.001 * v for v in p) for p in vertices], [], faces)
    for mat in materials:
        mesh.materials.append(mat)
    for poly, (material, smooth) in zip(mesh.polygons, finishes):
        poly.material_index = material
        poly.use_smooth = smooth
    mesh.update()
    obj = bpy.data.objects.new("Cinema camera", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (x, y, z)
    obj.rotation_euler.z = 0.46
    return obj
