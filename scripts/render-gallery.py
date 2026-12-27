"""Blender 5 background render. Run from the site root with --python scripts/render-gallery.py -- 0:132 1504 18."""

from pathlib import Path
from math import pi
import sys
import bpy
from mathutils import Vector

root = Path.cwd()
args = sys.argv[sys.argv.index("--") + 1 :]
width = int(args[1])
samples = int(args[2])
folder = root / "scratch" / ("gallery-" + str(width))
folder.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.refresh_devices()
for d in prefs.devices:
    d.use = d.type == "METAL"
sc.cycles.device = "GPU"
sc.cycles.samples = samples
sc.cycles.use_denoising = True
sc.cycles.use_animated_seed = False
sc.cycles.use_adaptive_sampling = False
sc.cycles.max_bounces = 5
sc.cycles.diffuse_bounces = 2
sc.cycles.transparent_max_bounces = 8
sc.cycles.sample_clamp_indirect = 3
sc.render.use_persistent_data = True
sc.render.resolution_percentage = 100
sc.render.resolution_x = width
sc.render.resolution_y = round(width / 2.35)
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGB"
sc.render.image_settings.compression = 15
sc.view_settings.view_transform = "Standard"
sc.world = bpy.data.worlds.new("Day")
sc.world.color = (0.44, 0.58, 0.75)


def material(name, c, rough=0.44, metal=0, grain=0):
    m = bpy.data.materials.new(name)
    if not m.use_nodes:
        m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*c, 1)
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Metallic"].default_value = metal
    if grain:
        n = m.node_tree.nodes.new
        link = m.node_tree.links.new
        tex = n("ShaderNodeTexCoord")
        noise = n("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = grain
        noise.inputs["Detail"].default_value = 3.0
        link(tex.outputs["Object"], noise.inputs[0])
        mix = n("ShaderNodeMixRGB")
        mix.inputs[1].default_value = (*(v * 0.61 for v in c), 1)
        mix.inputs[2].default_value = (*(v * 1.27 for v in c), 1)
        link(noise.outputs[0], mix.inputs[0])
        link(mix.outputs[0], bs.inputs["Base Color"])
        bump = n("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.14
        bump.inputs["Distance"].default_value = 0.003
        link(noise.outputs[0], bump.inputs["Height"])
        link(bump.outputs[0], bs.inputs["Normal"])
    return m


def rounded(obj, m, b=0.0):
    obj.data.materials.append(m)
    if b:
        be = obj.modifiers.new("Soft reflection", "BEVEL")
        be.width = b
        be.segments = 4
        be.harden_normals = True
        obj.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return obj


def box(name, pos, size, m, b=0.0, angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.rotation_euler.z = angle
    return rounded(obj, m, b)


def tube(name, pos, radius, depth, m, rot=(0, 0, 0), b=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=radius, depth=depth, location=pos, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    for face in obj.data.polygons:
        face.use_smooth = len(face.vertices) == 4
    return rounded(obj, m, b)


def ring(pos, r, t, m):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=192,
        minor_segments=24,
        major_radius=r,
        minor_radius=t,
        location=pos,
        rotation=(pi / 2, 0, 0),
    )
    obj = bpy.context.object
    for face in obj.data.polygons:
        face.use_smooth = True
    return rounded(obj, m)


def frame_material(path):
    m = bpy.data.materials.new(path.name)
    m.use_nodes = True
    tree = m.node_tree
    n = tree.nodes.new
    link = tree.links.new
    texture = n("ShaderNodeTexImage")
    texture.image = bpy.data.images.load(str(path))
    texture.extension = "EXTEND"
    e = n("ShaderNodeEmission")
    link(texture.outputs[0], e.inputs[0])
    link(e.outputs[0], tree.nodes["Material Output"].inputs[0])
    m.cycles.emission_sampling = "NONE"
    return m, texture


stone = material("Honed limestone", (0.65, 0.56, 0.43), 0.48, 0, 15)
plaster = material("Plaster", (0.72, 0.66, 0.56), 0.65, 0, 58)
wood = material("Oak", (0.32, 0.166, 0.079), 0.41, 0, 27)
dark = material("Fumed oak", (0.09, 0.042, 0.023), 0.41, 0, 24)
navy = material("Ink leather", (0.009, 0.025, 0.044), 0.48, 0, 210)
gold = material("Brushed champagne", (0.76, 0.53, 0.27), 0.205, 0.94)
brass = material("Bronze", (0.26, 0.159, 0.075), 0.265, 0.91)
ink = material("Ebonized brass", (0.016, 0.025, 0.033), 0.26, 0.67)
ivory = material("Paper", (0.83, 0.74, 0.57), 0.62)
crystal = material("Polished glass", (0.79, 0.93, 0.97), 0.035)
bs = crystal.node_tree.nodes.get("Principled BSDF")
bs.inputs["Transmission Weight"].default_value = 1.0
bs.inputs["IOR"].default_value = 1.47

# A full-width framed photographic print. Native scan at the opening camera pose.
art, tex = frame_material(root / "media/banners/portrait.webp")
bpy.ops.mesh.primitive_plane_add(size=2, location=(-1.76, 3, 1.64), rotation=(pi / 2, 0, 0))
o = bpy.context.object
o.scale = (1.645, 0.70, 1)
o.data.materials.append(art)
box("Mount", (-1.76, 3.035, 1.64), (3.42, 0.058, 1.53), ivory, 0.003)
box("Frame", (-1.76, 3.081, 1.64), (3.445, 0.12, 1.555), brass, 0.003)
box("Wall", (-0.75, 3.26, 2.1), (15, 0.2, 4.2), plaster)
box("Stone floor", (1, -1, -0.06), (14, 9, 0.12), stone, 0.003)
box("Ceiling", (1, -1, 4.08), (14, 9, 0.12), plaster)
box("Far return", (-4, -1, 2), (0.25, 9, 4), plaster)
box("Niche", (2.25, 3.08, 2), (1.43, 0.11, 4), dark)
for i in range(44):
    box("Fluted oak", (1.56 + i * 0.032, 2.985, 2), (0.023, 0.11, 4), wood, 0.003)
box("Stone return", (3.15, 2.72, 2), (0.34, 0.91, 4), stone, 0.012)
box("Cabinet", (4.52, 2.76, 0.37), (2.46, 0.62, 0.74), wood, 0.012)
for i in range(4):
    box("Panel", (3.608 + i * 0.614, 2.436, 0.369), (0.609, 0.035, 0.698), wood, 0.004)
box("Ledge", (4.52, 2.70, 0.757), (2.51, 0.74, 0.042), stone, 0.007)
# Mullions cast long raking shadows into the room.
for y in [-3.4, -2.0, -0.6, 0.8, 2.2, 3.6]:
    box("Window frame", (6.05, y, 2), (0.22, 0.085, 4), brass)
box("Lintel", (6.05, 0, 3.65), (0.2, 8, 0.12), plaster)
box("Low sill", (6.05, 0, 0.42), (0.24, 8, 0.84), plaster)

# Consultation desk, leather folio, pen and optical instrument.
box("Desk", (3.64, -0.77, 0.811), (3.88, 1.3, 0.12), wood, 0.019)
box("Inset", (3.64, -0.77, 0.846), (3.891, 1.311, 0.009), brass, 0.004)
box("Stone top", (3.64, -0.77, 0.862), (3.912, 1.328, 0.026), stone, 0.007)
for x in [1.87, 5.41]:
    box("Pedestal", (x, -0.72, 0.4), (0.25, 0.87, 0.8), dark, 0.032)
box("Folio", (2.92, -0.98, 0.891), (0.58, 0.37, 0.032), navy, 0.011, -0.18)
box("Cotton pages", (2.94, -0.98, 0.913), (0.51, 0.325, 0.012), ivory, 0.004, -0.18)
box("Cover", (2.933, -0.98, 0.924), (0.57, 0.364, 0.009), navy, 0.004, -0.18)
for x, r, l, m in [
    (2.973, 0.011, 0.225, ink),
    (2.935, 0.0114, 0.008, gold),
    (3.081, 0.0114, 0.008, gold),
    (2.853, 0.008, 0.023, gold),
]:
    tube("Pen", (x, -0.98 - (x - 2.973) * 0.25, 0.942), r, l, m, (0, pi / 2, -0.245), 0.001)
box("Pen clip", (3.036, -0.99, 0.953), (0.066, 0.006, 0.003), gold, 0.001, -0.245)

cx, cy, cz = 3.9, -0.8, 1.34
box("Base", (cx, cy, 0.909), (0.546, 0.273, 0.068), navy, 0.009)
box("Trim", (cx, cy, 0.944), (0.523, 0.249, 0.008), gold, 0.003)
box("Rest", (cx, cy, 0.964), (0.313, 0.13, 0.042), brass, 0.008)
ring((cx, cy, cz), 0.366, 0.016, gold)
ring((cx, cy + 0.014, cz), 0.379, 0.005, brass)
ring((cx, cy - 0.012, cz), 0.351, 0.011, crystal)
ring((cx, cy - 0.018, cz), 0.342, 0.0025, gold)
ring((cx, cy - 0.027, cz), 0.36, 0.003, ink)
# Trace rays through the circular aperture to a virtual image behind the glass.
# Its principal plane fills the viewing frustum exactly on the last frame.
window, photo = frame_material(root / "Homepage PNG sequence/women/0000.png")
n = window.node_tree.nodes.new
link = window.node_tree.links.new
geom = n("ShaderNodeNewGeometry")


def vm(op, a, b):
    node = n("ShaderNodeVectorMath")
    node.operation = op
    link(a, node.inputs[0])
    if isinstance(b, tuple):
        node.inputs[1].default_value = b
    else:
        link(b, node.inputs[1])
    return node.outputs[0]


pos = vm("SUBTRACT", geom.outputs["Position"], (cx, cy, cz))
ray = geom.outputs["Incoming"]
sep = n("ShaderNodeSeparateXYZ")
link(ray, sep.inputs[0])
comb = n("ShaderNodeCombineXYZ")
for i in range(3):
    link(sep.outputs[1], comb.inputs[i])
projected = vm("ADD", pos, vm("MULTIPLY", vm("DIVIDE", ray, comb.outputs[0]), (1.63, 1.63, 1.63)))
optical = vm("MULTIPLY", projected, (1, 1, 1))
power = optical.node.inputs[1]
uv = vm("ADD", optical, (0.5, 0, 0.5))
offset = uv.node.inputs[1]
photo.image.source = "SEQUENCE"
photo.image_user.frame_duration = 120
photo.image_user.frame_start = 1
photo.image_user.use_auto_refresh = True
sep = n("ShaderNodeSeparateXYZ")
link(uv, sep.inputs[0])
comb = n("ShaderNodeCombineXYZ")
link(sep.outputs[0], comb.inputs[0])
link(sep.outputs[2], comb.inputs[1])
link(comb.outputs[0], photo.inputs["Vector"])
bpy.ops.mesh.primitive_circle_add(
    vertices=256, radius=0.357, fill_type="NGON", location=(cx, cy, cz), rotation=(pi / 2, 0, 0)
)
bpy.context.object.data.materials.append(window)


def light(ty, pos, aim, power, color, r):
    bpy.ops.object.light_add(type=ty, location=pos)
    ob = bpy.context.object
    ob.rotation_euler = (Vector(aim) - ob.location).to_track_quat("-Z", "Y").to_euler()
    ob.data.energy = power
    ob.data.color = color
    if ty == "SUN":
        ob.data.angle = r
    else:
        ob.data.shape = "DISK"
        ob.data.size = r


light("SUN", (7, -2, 3.4), (2.2, 1.1, 0.9), 3.6, (1, 0.828, 0.66), 0.042)
light("AREA", (5.98, -0.4, 2.2), (3.4, 1, 1.15), 145, (0.77, 0.86, 1), 3.45)
light("AREA", (2, -3.2, 2.6), (2.35, 2.6, 1.38), 112, (1, 0.92, 0.81), 3.3)
bpy.ops.object.camera_add()
cam = bpy.context.object
sc.camera = cam
cam.data.lens = 32
cam.data.sensor_width = 36
cam.data.dof.use_dof = False


def bezier(a, b, c, d, t):
    return (
        Vector(a) * (1 - t) ** 3
        + Vector(b) * 3 * t * (1 - t) ** 2
        + Vector(c) * 3 * t * t * (1 - t)
        + Vector(d) * t**3
    )


# A track back with a lateral arc followed by a push through the center.
def pose(i):
    if i <= 72:
        t = i / 72
        loc = bezier(
            (-1.76, 3 - 3.29 * 32 / 36, 1.64),
            (-1.62, -1.96, 1.6),
            (1.24, -3.15, 1.59),
            (3.38, -2.86, 1.54),
            t,
        )
        aim = bezier((-1.76, 3, 1.64), (-1.5, 2.9, 1.66), (2.12, 0.16, 1.39), (3.42, -0.8, 1.315), t)
    else:
        t = (i - 72) / 60
        loc = bezier((3.38, -2.86, 1.54), (3.80, -2.44, 1.355), (3.9, -1.96, 1.34), (3.9, -1.13, 1.34), t)
        aim = bezier((3.42, -0.8, 1.315), (3.61, -0.8, 1.345), (3.9, -0.8, 1.34), (3.9, -0.8, 1.34), t)
    # The image is visible behind the free-standing lens. As the rim leaves
    # the view the lens aligns the virtual image with the coast camera.
    distance = cy - loc.y
    travel = min(max((i - 72) / 60, 0), 1)
    crop = travel * travel * (3 - 2 * travel)
    vw = (distance + 1.63) * 36 / 32
    plate = 1.77 * (1 + 1.63 / max(0.1, distance))
    size = min(plate, vw * (1 - 0.028 * (1 - crop)))
    power.default_value = (1 / size, 0, 2.35 / size)
    ax = (cx - loc.x) * 1.63 / max(0.1, distance)
    az = (cz - loc.z) * 1.63 / max(0.1, distance)
    # Recenter the optical axis inside the rim as the camera advances.
    mid_x = (aim.x - cx) + (aim.x - loc.x) * 1.63 / max(0.1, distance)
    mid_z = (aim.z - cz) + (aim.z - loc.z) * 1.63 / max(0.1, distance)
    ox = (0.23 - ax / size) * (1 - crop) - mid_x / size * crop
    oz = (0.012 - az * 2.35 / size) * (1 - crop) - mid_z * 2.35 / size * crop
    offset.default_value = (0.5 + ox, 0, 0.5 + oz)
    sc.frame_set(1 + round(max(0, i - 52) * 0.525))
    cam.location = loc
    cam.rotation_euler = (aim - loc).to_track_quat("-Z", "Y").to_euler()


for value in args[0].split(","):
    run = list(map(int, value.split(":")))
    for i in range(run[0], run[1] + 1) if len(run) == 2 else run:
        pose(i)
        sc.render.filepath = str(folder / f"{i:04}.png")
        bpy.ops.render.render(write_still=True)
        print("Rendered gallery", i, flush=True)
