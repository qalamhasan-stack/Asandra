"""Continuation from the last coast frame. Blender 5.2 --python scripts/render-studio.py -- 0:496 1504 10."""

import sys
from math import pi, cos, sin
from pathlib import Path
import bpy
from mathutils import Vector

root = Path.cwd()
sys.path.insert(0, str(root / "scripts"))
from practice_scene import configure, material, box, tube, frame_material, light

args = sys.argv[sys.argv.index("--") + 1 :]
width, samples = map(int, args[1:3])
folder = root / "scratch" / ("studio-" + str(width))
folder.mkdir(parents=True, exist_ok=True)
sc = configure(width, samples)
sc.cycles.max_bounces = 4
sc.cycles.diffuse_bounces = 1
sc.world.color = (0.21, 0.255, 0.32)
wall = material("Sandstone", (0.72, 0.61, 0.46), 0.62, 0, 0)
desk = material("Travertine", (0.54, 0.45, 0.355), 0.44, 0, 52)
wood = material("Walnut", (0.211, 0.084, 0.036), 0.34, 0, 28)
oak = material("Blonde oak", (0.44, 0.28, 0.15), 0.44, 0, 30)
ink = material("Ebonite", (0.009, 0.022, 0.035), 0.23)
gold = material("Satin brass", (0.82, 0.52, 0.22), 0.19, 0.93)
chrome = material("Silver", (0.72, 0.76, 0.81), 0.21, 0.95)
paper = material("Cotton", (0.8, 0.74, 0.65), 0.6, 0, 0)
navy = material("Ink", (0.009, 0.023, 0.04), 0.45, 0, 0)
green = material("Sage", (0.074, 0.185, 0.16), 0.65, 0, 0)
font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial.ttf")


def letter(s, x, y, z, size, mat):
    bpy.ops.object.text_add(location=(x, y, z))
    t = bpy.context.object
    t.data.body = s
    t.data.align_x = "CENTER"
    t.data.font = font
    t.data.size = size
    t.data.extrude = 0.00005
    t.data.materials.append(mat)


def print_photo(name, x, y, z, w, flat=False):
    path = (
        root / "media/banners" / (name + ".webp") if name else root / "Homepage PNG sequence/journey/0400.png"
    )
    m, _ = frame_material(path)
    h = w / 2.35
    bpy.ops.mesh.primitive_plane_add(size=2, location=(x, y, z), rotation=(0 if flat else pi / 2, 0, 0))
    ob = bpy.context.object
    ob.scale = (w / 2, h / 2, 1)
    ob.data.materials.append(m)


def framed(name, x, y, z, w, r):
    box("Champagne surround", (x, y + 0.022, z), (w + r * 2.6, 0.04, w / 2.35 + r * 2.6), gold, r * 0.12)
    box("Rag mat", (x, y + 0.005, z), (w + r * 2, 0.009, w / 2.35 + r * 2), paper)
    print_photo(name, x, y, z, w)


# The film opens on the exact coast projection. The wall is shared with
# the physician portrait and the three windows on the far side of the room.
box("Plaster", (3, 1.17, 2), (18, 0.16, 4), wall)
box("Ceiling", (3, -0.38, 3.8), (18, 3, 0.1), paper)
box("Floor", (3, -1.8, -0.05), (18, 7, 0.1), oak)
for x0, n in [(-2.16, 10), (0.83, 18), (2.86, 32), (7.81, 7)]:
    for i in range(n):
        box("Ribbed oak", (x0 + i * 0.031, 1.034, 1.9), (0.024, 0.102, 3.8), wood, 0.003)
framed(None, -3.42, 1, 1.79, 2.35, 0.036)
framed("f222", -0.61, 1, 2.065, 2.35, 0.036)
for i, name in enumerate(["bh", "ext", "lounge"]):
    framed(name, 5.14 + 1.066 * i, 0.96, 1.464, 1.005, 0.018)
box("Stone sill", (6.2, 0.91, 1.158), (3.37, 0.33, 0.05), desk, 0.006)
framed("conversation", 9.29, 1, 1.79, 2.35, 0.029)
for i in range(10):
    box("Window mullion", (-4.6 + i * 1.62, -1.6, 2.6), (0.086, 0.12, 4.1), wood).visible_camera = False
# A few fronds on the sunny side of the glazing cast soft angled shadows.
for j, x0 in enumerate([-0.44, 1.41, 2.82, 3.54]):
    for i in range(6):
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=12, ring_count=6, location=(x0 + i * 0.056, -1.35, 1.77 + 0.06 * j + 0.015 * i)
        )
        leaf = bpy.context.object
        leaf.scale = (0.035 + i * 0.001, 0.014, 0.29 - 0.014 * i)
        leaf.rotation_euler.y = -0.63 - 0.034 * i
        leaf.visible_camera = False
        leaf.data.materials.append(green)
box("Lintel", (3, -1.6, 3.12), (17, 0.1, 0.124), wood).visible_camera = False

# A single long material surface supports every detail, so even frames
# halfway between chapters still have consistent perspective and shadows.
z = 0.86
box("Stone", (2.61, -0.04, z - 0.038), (6.25, 1.04, 0.076), desk, 0.006)
box("Shadow reveal", (2.61, -0.04, z - 0.081), (6.22, 1, 0.012), gold, 0.002)
box("Oak base", (2.61, -0.04, 0.37), (6.1, 0.93, 0.77), wood, 0.01)
if (root / "scripts/cinema_prop.py").exists():
    from cinema_prop import camera_model

    camera_model(0.36, 0, z)
else:
    box("Test", (0.36, 0, z + 0.2), (0.31, 0.08, 0.4), ink)
if (root / "scripts/stationery.py").exists():
    from stationery import thank_you, journal

    thank_you(4.49, -0.015, z)
    journal(5.18, 0, z)
else:
    for x in [4.49, 5.18]:
        box("Test", (x, 0, z + 0.01), (0.23, 0.22, 0.02), navy)


# Booking. A cream note and a telephone with a photograph of the entrance.
def note(x, y):
    box("Writing case", (x, y, z + 0.006), (0.21, 0.273, 0.012), navy, 0.004)
    box("Paper", (x, y, z + 0.014), (0.19, 0.246, 0.005), paper, 0.0008)
    letter("AsandraMD", x, y + 0.084, z + 0.0166, 0.025, ink)
    for i in range(7):
        box("Rule", (x, y + 0.059 - i * 0.019, z + 0.01657), (0.138, 0.00054, 0.00006), gold)


note(1.14, 0)
box("Phone", (1.218, -0.026, z + 0.022), (0.091, 0.166, 0.011), chrome, 0.005)
box("Glass", (1.218, -0.026, z + 0.027), (0.089, 0.164, 0.003), ink, 0.001)
letter("AsandraMD", 1.218, 0.018, z + 0.0286, 0.013, paper)
print_photo("door", 1.218, -0.018, z + 0.02861, 0.081, True)
tube("Receiver", (1.218, -0.080, z + 0.02865), 0.011, 0.0001, green)
# Appointment image in a brass desk frame.
framed("f214", 1.74, 0.068, z + 0.121, 0.342, 0.0078)
box("Plinth", (1.74, 0.085, z + 0.0175), (0.22, 0.095, 0.035), gold, 0.002)
# Laboratory samples in a machined rack.
x = 2.29
box("Base", (x, 0, z + 0.012), (0.246, 0.115, 0.024), navy, 0.005)
box("Trim", (x, 0, z + 0.024), (0.24, 0.109, 0.003), gold, 0.001)
glass = material("Sapphire enamel", (0.025, 0.13, 0.188), 0.156, 0.32)
for i in range(-2, 3):
    px = x + 0.043 * i
    tube("Socket", (px, 0, z + 0.029), 0.021, 0.011, ink, b=0.002)
    tube("Vial", (px, 0, z + 0.085), 0.014, 0.12, glass, b=0.007)
    tube("Label", (px, 0, z + 0.088), 0.0141, 0.037, paper)
    tube("Collar", (px, 0, z + 0.146), 0.011, 0.016, chrome)
    tube("Cap", (px, 0, z + 0.157), 0.014, 0.015, gold if i % 2 else chrome, b=0.001)
    tube("Seal", (px, 0, z + 0.165), 0.008, 0.001, ink)
# Reading the results together.
box("Tablet", (2.84, 0, z + 0.008), (0.313, 0.166, 0.016), chrome, 0.006)
box("Ink", (2.84, 0, z + 0.016), (0.309, 0.163, 0.003), ink, 0.0014)
print_photo("f252", 2.84, 0, z + 0.0176, 0.285, True)
note(3.39, 0.01)
tube("Pen", (3.425, -0.01, z + 0.023), 0.006, 0.176, ink, (0, pi / 2, 1.15), 0.002)
for i in [-0.078, 0.034, 0.071, 0.086]:
    tube(
        "Band",
        (3.425 + cos(1.15) * i, -0.01 + sin(1.15) * i, z + 0.023),
        0.00625,
        0.004,
        gold,
        (0, pi / 2, 1.15),
        0.0005,
    )


# A stethoscope, continuous curved silicone tubing and metal ear tubes.
def curve(name, points, radius, mat):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions = "3D"
    c.bevel_depth = radius
    c.bevel_resolution = 5
    c.resolution_u = 16
    s = c.splines.new("BEZIER")
    s.bezier_points.add(len(points) - 1)
    for p, co in zip(s.bezier_points, points):
        p.co = co
        p.handle_left_type = p.handle_right_type = "AUTO"
    ob = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(mat)


x = 3.94
box("Pad", (x, 0, z + 0.004), (0.344, 0.249, 0.008), green, 0.003, -0.15)
for r, h, dep, m in [
    (0.037, 0.012, 0.008, ink),
    (0.036, 0.017, 0.009, chrome),
    (0.031, 0.022, 0.006, gold),
    (0.025, 0.026, 0.004, chrome),
    (0.015, 0.032, 0.01, chrome),
]:
    tube("Chest piece", (x + 0.055, 0.019, z + h), r, dep, m, b=0.0018)
curve(
    "Silicone",
    [
        (x + 0.055, 0.019, z + 0.032),
        (x + 0.117, 0.003, z + 0.017),
        (x + 0.122, -0.043, z + 0.015),
        (x + 0.012, -0.079, z + 0.015),
        (x - 0.056, -0.035, z + 0.015),
    ],
    0.0068,
    ink,
)
for sign in [-1, 1]:
    a = x - 0.056
    curve(
        "Binaural",
        [(a, -0.035, z + 0.015), (a + sign * 0.043, -0.010, z + 0.015), (a + sign * 0.048, 0.024, z + 0.015)],
        0.0062,
        ink,
    )
    curve(
        "Earpiece",
        [
            (a + sign * 0.048, 0.024, z + 0.015),
            (a + sign * 0.043, 0.072, z + 0.015),
            (a + sign * 0.024, 0.085, z + 0.015),
        ],
        0.0033,
        chrome,
    )
    tube("Ear tip", (a + sign * 0.02, 0.085, z + 0.015), 0.006, 0.016, ink, (0, pi / 2, 0), 0.002)
light("SUN", (-4, -4.8, 4.6), (0, 0, 0.86), 3.3, (1, 0.807, 0.63), 0.05)
for x in [-1.2, 2.7, 6.65]:
    light("AREA", (x, -1.1, 3.2), (x + 0.7, 0.15, 0.84), 69, (0.83, 0.91, 1), 2.15)
bpy.ops.object.camera_add()
camera = bpy.context.object
sc.camera = camera
camera.data.lens = 36
camera.data.sensor_width = 36
camera.data.clip_start = 0.009

# Camera position and look-at coordinates in the shared room. The extra
# control points take the camera out from the wall and over the desk.
keys = [
    (0, (-3.42, -1.35, 1.79), (-3.42, 1, 1.79)),
    (20, (-3.02, -2.43, 1.65), (-2.89, 1, 1.79)),
    (35, (-1.77, -2.55, 1.63), (-1.49, 1, 1.77)),
    (56, (-0.61, -1.32, 2.065), (-0.61, 1, 2.065)),
    (74, (-0.16, -1.43, 1.666), (-0.24, 0.45, 1.458)),
    (96, (-0.045, -1.184, 1.29), (0.062, 0.005, 1.069)),
    (111, (0.554, -0.989, 1.417), (0.565, 0.012, 0.915)),
    (128, (0.93, -0.236, 1.62), (0.99, 0.025, 0.88)),
    (140, (1.22, -0.43, 1.39), (1.274, 0.06, 0.924)),
    (152, (1.514, -0.616, 1.091), (1.565, 0.06, 0.966)),
    (164, (1.832, -0.49, 1.104), (1.85, 0.02, 0.944)),
    (176, (2.027, -0.525, 1.12), (2.161, 0, 0.947)),
    (188, (2.38, -0.462, 1.266), (2.425, 0, 0.912)),
    (200, (2.694, -0.245, 1.534), (2.692, 0, 0.875)),
    (224, (3.086, -0.367, 1.454), (3.23, 0.01, 0.884)),
    (248, (3.829, -0.28, 1.592), (3.763, -0.035, 0.871)),
    (265, (4.119, -0.412, 1.34), (4.115, 0, 0.888)),
    (280, (4.177, -0.343, 1.508), (4.33, 0.018, 0.867)),
    (296, (4.309, -0.197, 1.538), (4.355, 0.006, 0.87)),
    (312, (4.43, -0.295, 1.62), (4.332, -0.051, 0.867)),
    (328, (4.633, -0.392, 1.465), (4.652, 0.016, 0.882)),
    (344, (4.892, -0.29, 1.595), (5.015, 0.014, 0.89)),
    (364, (4.88, -0.929, 1.337), (5.057, 0.16, 0.983)),
    (376, (4.91, -0.94, 1.28), (4.936, 0.81, 1.271)),
    (392, (4.726, -0.489, 1.492), (4.827, 0.96, 1.464)),
    (416, (5.91, -0.447, 1.394), (5.902, 0.96, 1.464)),
    (440, (7.029, -0.443, 1.534), (6.962, 0.96, 1.464)),
    (463, (8.072, -1.654, 1.361), (7.812, 1, 1.641)),
    (477, (8.799, -1.858, 1.598), (8.787, 1, 1.753)),
    (496, (9.29, -1.34, 1.79), (9.29, 1, 1.79)),
]


def spline(i, index):
    k = next(j for j in range(len(keys) - 1) if keys[j + 1][0] >= i)
    a, b, c, d = [keys[j] for j in (max(0, k - 1), k, k + 1, min(k + 2, len(keys) - 1))]
    unit = c[0] - b[0]
    t = (i - b[0]) / unit
    v0, v1, v2, v3 = [Vector(p[index]) for p in (a, b, c, d)]
    m1 = (v2 - v0) * unit / (c[0] - a[0])
    m2 = (v3 - v1) * unit / (d[0] - b[0])
    return (
        v1 * (1 - t * t * (3 - 2 * t))
        + v2 * t * t * (3 - 2 * t)
        + m1 * t * (1 - t) ** 2
        - m2 * t * t * (1 - t)
    )


for value in args[0].split(","):
    limits = list(map(int, value.split(":")))
    for i in range(limits[0], limits[1] + 1) if len(limits) == 2 else limits:
        camera.location = spline(i, 1)
        camera.rotation_euler = (spline(i, 2) - camera.location).to_track_quat("-Z", "Y").to_euler()
        sc.render.filepath = str(folder / f"{i:04}.png")
        bpy.ops.render.render(write_still=True)
        print("Studio frame", i, flush=True)
