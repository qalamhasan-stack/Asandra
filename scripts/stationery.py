"""Desk props for the practice camera. All measurements are in metres."""

from math import cos, pi, sin
from pathlib import Path

import bpy


def _finish(name, rgb, roughness, metal=0, grain=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    surface = nodes.get("Principled BSDF")
    surface.inputs["Base Color"].default_value = (*rgb, 1)
    surface.inputs["Metallic"].default_value = metal
    surface.inputs["Roughness"].default_value = roughness
    if grain:
        link = mat.node_tree.links.new
        coords = nodes.new("ShaderNodeTexCoord")
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = grain
        noise.inputs["Detail"].default_value = 2
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.23
        bump.inputs["Distance"].default_value = 0.00016
        link(coords.outputs["Object"], noise.inputs["Vector"])
        link(noise.outputs["Fac"], bump.inputs["Height"])
        link(bump.outputs["Normal"], surface.inputs["Normal"])
    return mat


def _place(name, data, parent, xyz, angle=0):
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    obj.location = xyz
    obj.rotation_euler.z = angle
    return obj


def _mesh(name, parent, mat, vertices, faces, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.materials.append(mat)
    data.update()
    obj = _place(name, data, parent, (0, 0, 0))
    if bevel:
        mod = obj.modifiers.new("Edge light", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod.harden_normals = True
        obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return obj


def _sheet(parent, name, mat, base, thickness, corners, bevel=0):
    """Extrude a folded paper shape or board from its lower surface."""
    n = len(corners)
    verts = [(u, v, h) for h in (base, base + thickness) for u, v in corners]
    faces = [list(reversed(range(n))), list(range(n, n * 2))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, j + n, i + n))
    return _mesh(name, parent, mat, verts, faces, bevel)


def _rect(parent, name, mat, x, y, z, width, height, depth, bevel=0):
    a, b = width / 2, height / 2
    corners = [(x - a, y - b), (x + a, y - b), (x + a, y + b), (x - a, y + b)]
    return _sheet(parent, name, mat, z, depth, corners, bevel)


def _inscription(parent, text, mat, x, y, z, width, script=False, spacing=1.0):
    curve = bpy.data.curves.new(text, "FONT")
    curve.body = text
    curve.resolution_u = 10
    curve.space_character = spacing
    curve.extrude = 0.003
    curve.bevel_depth = 0.002
    curve.bevel_resolution = 2
    curve.materials.append(mat)
    fonts = ("SnellRoundhand.ttc", "Apple Chancery.ttf", "Georgia Italic.ttf") if script else ("Arial.ttf",)
    for filename in fonts:
        path = Path("/System/Library/Fonts/Supplemental") / filename
        if path.exists():
            try:
                curve.font = bpy.data.fonts.load(str(path), check_existing=True)
                break
            except (RuntimeError, ValueError, OSError):
                continue
    else:
        if script:
            curve.shear = 0.22
    obj = _place(text, curve, parent, (x, y, z))
    bpy.context.view_layer.update()
    # Use the ink bounds so that swashes and descenders stay optically centred.
    xs, ys, _ = zip(*obj.bound_box)
    scale = width / max(0.01, max(xs) - min(xs))
    obj.scale = (scale,) * 3
    obj.location.x -= (min(xs) + max(xs)) * scale * 0.5
    obj.location.y -= (min(ys) + max(ys)) * scale * 0.5


def thank_you(x, y, z):
    paper = _finish("Cotton rag", (0.91, 0.838, 0.692), 0.76, grain=1350)
    ink = _finish("Antique gold ink", (0.35, 0.161, 0.034), 0.34, 0.54)
    gold = _finish("Gilt paper edge", (0.71, 0.435, 0.15), 0.3, 0.73)
    sage = _finish("Eucalyptus paper", (0.20, 0.343, 0.258), 0.69, grain=1100)
    liner = _finish("Envelope lining", (0.117, 0.21, 0.163), 0.72)
    navy = _finish("Ink blue correspondence", (0.011, 0.037, 0.062), 0.55)
    envelope = _place("Open stationery", None, None, (x - 0.025, y - 0.032, z), -0.18)
    _rect(envelope, "Envelope back", sage, 0, 0, 0, 0.233, 0.133, 0.00052, 0.00015)
    _sheet(
        envelope,
        "Turned flap",
        sage,
        0,
        0.00045,
        [
            (-0.1165, 0.0664),
            (0.1165, 0.0664),
            (0.005, 0.138),
            (-0.005, 0.138),
        ],
    )
    _sheet(
        envelope,
        "Flap lining",
        liner,
        0.00046,
        0.00012,
        [
            (-0.109, 0.0664),
            (0.109, 0.0664),
            (0.004, 0.134),
            (-0.004, 0.134),
        ],
    )
    _rect(envelope, "Enclosure", navy, 0, 0.013, 0.00054, 0.219, 0.143, 0.00065)
    _rect(envelope, "Enclosure rule", gold, 0, 0.08, 0.0012, 0.209, 0.00049, 0.00006)
    for side in (-1, 1):
        flap = [(0.1165, -0.0665), (0.1165, 0.0665), (0.012, -0.002)]
        if side < 0:
            flap = [(-u, v) for u, v in reversed(flap)]
        _sheet(envelope, "Side fold", sage, 0.0012, 0.00039, flap)
    _sheet(
        envelope,
        "Pocket",
        sage,
        0.0016,
        0.00046,
        [
            (-0.1165, -0.0665),
            (0.1165, -0.0665),
            (0.022, 0.009),
            (-0.022, 0.009),
        ],
    )

    note = _place("Letterpress card", None, None, (x + 0.032, y, z + 0.00207), 0.15)
    _rect(note, "Gilded edge", gold, 0, 0, 0, 0.205, 0.119, 0.0011, 0.00022)
    _rect(note, "Card stock", paper, 0, 0, 0.0011, 0.205, 0.119, 0.00049, 0.00015)
    for sign in (-1, 1):
        _rect(note, "Foil rule", gold, 0, sign * 0.053, 0.00159, 0.192, 0.00054, 0.00008)
        _rect(note, "Foil rule", gold, sign * 0.096, 0, 0.00159, 0.00054, 0.106, 0.00008)
    _inscription(note, "Thank you", ink, 0, 0.001, 0.00172, 0.144, script=True)


def _pen(parent, gold, lacquer):
    # Cylindrical sections run along the local Y axis, with the cap posted.
    def turn(name, mat, start, end, r0, r1):
        n = 48
        a = [2 * pi * i / n for i in range(n)]
        vertices = [(r * cos(t), y, r * sin(t)) for y, r in ((start, r0), (end, r1)) for t in a]
        faces = [list(range(n)), list(reversed(range(n, 2 * n)))]
        for i in range(n):
            j = (i + 1) % n
            faces.append((i, i + n, j + n, j))
        obj = _mesh(name, parent, mat, vertices, faces)
        for face in obj.data.polygons:
            face.use_smooth = len(face.vertices) == 4

    turn("Lacquer barrel", lacquer, -0.04, 0.034, 0.0061, 0.0068)
    turn("Cap lip", gold, 0.034, 0.0375, 0.0076, 0.0076)
    turn("Cap", lacquer, 0.0375, 0.084, 0.0076, 0.0067)
    turn("Cap crown", gold, 0.084, 0.0854, 0.0067, 0.0067)
    turn("Finial", lacquer, 0.0854, 0.088, 0.0067, 0.0052)
    _rect(parent, "Pocket clip", gold, 0, 0.065, 0.0078, 0.0029, 0.041, 0.0017, 0.0007)
    _rect(parent, "Clip spring", gold, 0, 0.084, 0.005, 0.003, 0.003, 0.004, 0.0006)
    turn("Section ring", gold, -0.042, -0.04, 0.0061, 0.0061)
    turn("Section", lacquer, -0.064, -0.042, 0.0044, 0.0057)
    turn("Nib collar", gold, -0.066, -0.064, 0.0049, 0.0049)
    turn("Feed", lacquer, -0.076, -0.066, 0.0021, 0.0037)
    _sheet(
        parent,
        "Gold nib",
        gold,
        0.0032,
        0.00053,
        [
            (-0.00035, -0.087),
            (0.00035, -0.087),
            (0.0046, -0.073),
            (0.003, -0.065),
            (-0.003, -0.065),
            (-0.0046, -0.073),
        ],
    )
    _rect(parent, "Ink slit", lacquer, 0, -0.081, 0.00374, 0.00029, 0.011, 0.00007)


def journal(x, y, z):
    cloth = _finish("Midnight linen", (0.008, 0.027, 0.052), 0.44, grain=950)
    crease = _finish("Pressed linen", (0.003, 0.011, 0.019), 0.54)
    pages = _finish("Warm laid paper", (0.825, 0.751, 0.618), 0.66, grain=1200)
    foil = _finish("Champagne foil", (0.93, 0.623, 0.257), 0.29, 0.62)
    ribbon = _finish("Sage silk", (0.18, 0.35, 0.247), 0.39)
    lacquer = _finish("Lacquer", (0.006, 0.014, 0.018), 0.127, 0.12)
    book = _place("The journal", None, None, (x - 0.022, y, z), -0.135)
    _rect(book, "Back board", cloth, 0, 0, 0, 0.174, 0.222, 0.0032, 0.00068)
    _rect(book, "Bound spine", cloth, -0.083, 0, 0.0004, 0.009, 0.222, 0.0256, 0.002)
    for i in range(10):
        _rect(book, "Signature", pages, 0.002, 0, 0.0032 + i * 0.002, 0.162, 0.216, 0.002, 0.00019)
    _sheet(
        book,
        "Bookmark",
        ribbon,
        0.0149,
        0.00036,
        [
            (0.038, -0.129),
            (0.042, -0.126),
            (0.046, -0.128),
            (0.043, -0.105),
            (0.035, -0.105),
        ],
    )
    _rect(book, "Cover", cloth, 0, 0, 0.0232, 0.174, 0.222, 0.0032, 0.00086)
    _rect(book, "Hinge", crease, -0.076, 0, 0.0264, 0.00125, 0.22, 0.00012)
    _rect(book, "Spine stamp", foil, -0.0705, 0, 0.0264, 0.00053, 0.207, 0.00012)
    _inscription(book, "AsandraMD", foil, 0.007, 0.072, 0.02651, 0.061, spacing=0.94)
    _rect(book, "Cover rule", foil, 0.007, 0.039, 0.0264, 0.025, 0.00061, 0.00012)
    _inscription(book, "Journal", foil, 0.007, 0.003, 0.02655, 0.104, spacing=0.95)
    pen = _place("Fountain pen", None, None, (x + 0.109, y - 0.009, z + 0.00692), -0.275)
    # The section ring and the wider cap lip both touch the stone.
    pen.rotation_euler.x = 0.0202
    _pen(pen, foil, lacquer)
