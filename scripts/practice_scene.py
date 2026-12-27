"""Shared Cycles setup, materials and geometry for the two halves of the homepage."""

from math import pi
import bpy
from mathutils import Vector


def configure(width, samples):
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
    return sc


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
