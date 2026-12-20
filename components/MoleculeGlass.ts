import {
  CylinderGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  PerspectiveCamera,
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'

// Estradiol, the first PubChem 3D conformer, rounded to 0.001 Å.
// https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/5757/record/JSON?record_type=3d
const points = [
  [5.061, 1.15, 0.267],
  [-5.857, 0.148, 0.439],
  [2.664, 0.584, 0.148],
  [1.984, -0.695, -0.379],
  [0.515, -0.78, 0.035],
  [-0.246, 0.436, -0.575],
  [4.095, 0.335, -0.367],
  [1.955, 1.793, -0.475],
  [2.944, -1.806, 0.038],
  [0.44, 1.776, -0.195],
  [4.337, -1.161, -0.088],
  [-0.154, -2.073, -0.435],
  [2.665, 0.731, 1.691],
  [-1.74, 0.364, -0.267],
  [-1.569, -2.159, 0.131],
  [-2.353, -0.874, 0.022],
  [-2.555, 1.506, -0.351],
  [-3.737, -0.93, 0.269],
  [-3.929, 1.436, -0.112],
  [-4.52, 0.219, 0.203],
  [2.004, -0.675, -1.482],
  [0.44, -0.75, 1.13],
  [-0.178, 0.354, -1.671],
  [4.153, 0.52, -1.447],
  [2.105, 1.794, -1.563],
  [2.388, 2.73, -0.105],
  [2.855, -2.688, -0.604],
  [2.763, -2.127, 1.07],
  [0.252, 2.003, 0.861],
  [0.001, 2.601, -0.767],
  [4.923, -1.321, 0.824],
  [4.901, -1.61, -0.912],
  [0.41, -2.954, -0.111],
  [-0.189, -2.101, -1.532],
  [3.168, 1.659, 1.99],
  [1.658, 0.77, 2.114],
  [3.188, -0.091, 2.19],
  [-1.512, -2.429, 1.193],
  [-2.103, -2.966, -0.385],
  [5.936, 0.868, -0.052],
  [-2.14, 2.475, -0.612],
  [-4.204, -1.881, 0.514],
  [-4.526, 2.342, -0.18],
  [-6.241, 1.038, 0.349],
].map(([x, y, z]) => new Vector3(x + 0.15, y + 0.1, z))

const hydrogens = [3, 4, 5, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 12, 14, 14, 0, 16, 17, 18, 1]
const bonds = [
  [0, 6],
  [1, 19],
  [2, 3],
  [2, 6],
  [2, 7],
  [2, 12],
  [3, 4],
  [3, 8],
  [4, 5],
  [4, 11],
  [5, 9],
  [5, 13],
  [6, 10],
  [7, 9],
  [8, 10],
  [11, 14],
  [13, 15],
  [13, 16],
  [14, 15],
  [15, 17],
  [16, 18],
  [17, 19],
  [18, 19],
  ...hydrogens.map((parent, index) => [parent, 20 + index]),
]

const radius = (i: number) => (i < 2 ? 0.56 : i < 20 ? 0.481 : 0.216)

const vertexShader = /* glsl */ `
  attribute float grade;
  varying vec3 vPosition, vNormal;
  varying float vGrade, vContact;

  #ifdef SPHERE
    attribute vec4 neighbor0, neighbor1, neighbor2, neighbor3;
    varying vec4 N0, N1, N2, N3;

    vec4 viewOffset(vec4 neighbor) {
      return vec4(mat3(modelViewMatrix) * neighbor.xyz, neighbor.w);
    }
  #endif

  void main() {
    vec4 eye = modelViewMatrix * instanceMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * eye;
    vPosition = eye.xyz;
    vNormal = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    vGrade = grade;
    vContact = 1.;
    #ifdef SPHERE
      N0 = viewOffset(neighbor0);
      N1 = viewOffset(neighbor1);
      N2 = viewOffset(neighbor2);
      N3 = viewOffset(neighbor3);
    #else
      vContact = 1. - 2. * abs(uv.y - 0.5);
    #endif
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vPosition, vNormal;
  varying float vGrade, vContact;
  #ifdef SPHERE
    varying vec4 N0, N1, N2, N3;
  #endif

  // Virtual blue cyclorama, two long strip lights and a diffused overhead softbox.
  float windowLight(vec2 xy, vec2 width, float blur) {
    vec2 d = abs(xy) - width;
    return 1. - smoothstep(-blur, blur, max(d.x, d.y));
  }

  vec3 studio(vec3 direction) {
    vec3 ray = normalize(direction + (vPosition + cameraPosition) * .051);
    vec3 env = vec3(0.001, 0.009, 0.022);
    env += vec3(0.14, 0.21, 0.35) * smoothstep(-0.1, 0.99, ray.y);
    env += vec3(0.03, 0.19, 0.28) * smoothstep(0.45, 0.93, -ray.y);
    env += vec3(0.32, 0.57, 0.89) * pow(max(0., dot(ray, vec3(0.48, -0.3, -0.82))), 12.);
    env += vec3(1.81, 3.6, 4.3) * windowLight(ray.xy - vec2(.38,-.60), vec2(.46,.08), .055) * step(ray.z, 0.);
    env += vec3(0.5, 0.64, 1.) * windowLight(ray.xy - vec2(.38,-.47), vec2(.40,.017), .023) * step(ray.z, 0.);
    env += vec3(3.4, 2.6, 2.1) * windowLight(ray.xy - vec2(-.66,.10), vec2(.018,.47), .024) * step(ray.z, 0.);
    vec2 ceil = vec2(ray.x + .39, ray.z - .34 + ray.x * .25);
    env += vec3(1.2, 1.56, 1.8) * windowLight(ceil, vec2(.45, .20), .25) * step(0., ray.y);
    env += vec3(8.0, 8.3, 8.6) * windowLight(ceil, vec2(.33, .08), .039) * step(0., ray.y);
    env += vec3(6.) * windowLight(ceil - vec2(0., .22), vec2(.30, .019), .027) * step(0., ray.y);
    vec2 left = vec2(ray.z + ray.y * .28 + .39, ray.y - .04);
    env += vec3(1., 3.1, 5.) * windowLight(left, vec2(.11, .58), .047) * step(ray.x, 0.);
    env += vec3(6.2, 4.4, 2.7) * windowLight(ray.zy - vec2(-.28, .11), vec2(.049, .53), .03) * step(0., ray.x);
    env += vec3(1., 2.3, 2.8) * windowLight(ray.xz - vec2(.24, -.18), vec2(.33, .047), .06) * step(ray.y, 0.);
    return env;
  }

  // Neighboring atoms create shadows and caustics within the glass.
  float silhouette(vec4 center, vec3 start, vec3 ray) {
    vec3 offset = center.xyz - start;
    float along = max(0., dot(ray, offset));
    vec3 distanceToRay = offset - ray * along;
    float d = length(distanceToRay) / center.w;
    return (1. - smoothstep(.21, 1.43, d)) * (.31 + .69 * smoothstep(.54, .9, d));
  }
  float shadow(vec4 center, vec3 nor) {
    return pow(max(0.,dot(normalize(center.xyz), nor)), 5.);
  }

  void main() {
    vec3 nor = normalize(vNormal);
    vec3 inc = normalize(vPosition);
    float facing = max(0., -dot(inc, nor));
    float fresnel = .123 + .877 * pow(1. - facing, 3.);
    vec3 reflection = reflect(inc, nor);
    vec3 surface = studio(reflection);

    vec3 tint = vec3(.31, .72, .96);
    if (vGrade < 1.) tint = vec3(.56, 1., .48);
    if (vGrade > 1.5) tint = vec3(.86, .88, .95);

    // Two interfaces of optical glass, plus a single internal reflection.
    vec3 through = refract(inc, nor, .69);
    vec3 exitNormal = nor - 2. * dot(through, nor) * through;
    vec3 outgoing = refract(through, -exitNormal, 1./.69);
    vec3 bounce = reflect(through, exitNormal);
    vec3 rear = studio(outgoing) * tint * .65;
    rear += .095 * studio(bounce) * tint;

    #ifdef SPHERE
      float radius = vGrade < 1. ? .56 : vGrade > 1.5 ? .216 : .481;
      vec3 start = exitNormal * radius;
      float block = max(max(silhouette(N0, start, outgoing), silhouette(N1, start, outgoing)),
                        max(silhouette(N2, start, outgoing), silhouette(N3, start, outgoing)));
      rear *= 1. - block * .55;
      rear += tint * .052 * block;
      start = nor * radius;
      float occlusion = max(max(silhouette(N0, start, reflection), silhouette(N1, start, reflection)),
                            max(silhouette(N2, start, reflection), silhouette(N3, start, reflection)));
      surface *= 1. - .3 * occlusion;
      float shade = max(max(shadow(N0, nor), shadow(N1, nor)),
                        max(shadow(N2, nor), shadow(N3, nor)));
      rear *= 1. - .84 * shade;
      surface *= 1. - .75 * shade;
    #else
      fresnel += .20;
    #endif

    vec3 color = mix(rear, surface, fresnel);
    color += tint * .045 * pow(1. - abs(facing - .38), 5.);
    color += tint * .39 * pow(1. - abs(facing - .29), 25.);
    color += vec3(.56,.85,.98) * pow(max(0., 1. - facing), 7.);
    color *= smoothstep(.20, .85, vContact) * .66 + .34;
    color *= smoothstep(-22., -14., vPosition.z) * 1.13 + .31;
    color = color * (2.51 * color + .03) / (color * (2.43 * color + .59) + .14);
    float sharpness = smoothstep(-4.3, 1.45, vPosition.z + cameraPosition.z);
    gl_FragColor = vec4(sqrt(color), .68 + .32 * sharpness);
    gl_FragColor.rgb *= gl_FragColor.a;
  }
`

// Keep the whole model in a single target. Its alpha holds both coverage and
// distance to the focal plane, so no separate camera depth pass is required.
function buildLens() {
  const image = new WebGLRenderTarget(1, 1, {
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    samples: 4,
  })
  const pixel = new Vector2()
  const plane = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: { image: { value: image.texture }, pixel: { value: pixel } },
      vertexShader: /* glsl */ `
      varying vec2 texCoord;
      void main() {
        texCoord = uv;
        gl_Position = vec4(position, 1.);
      }
    `,
      fragmentShader: /* glsl */ `
      varying vec2 texCoord;
      uniform sampler2D image;
      uniform vec2 pixel;

      void main() {
        vec4 sample0 = textureLod(image, texCoord, .32);
        vec4 halo = textureLod(image, texCoord, 5.55);
        float coc = 1. - smoothstep(.64, 1., sample0.a);
        float lens = min(3.25, max(1.0, -.85 * log2(270. * max(pixel.x,pixel.y)) + .86));
        vec2 delta = pixel * exp2(lens) * .4;
        vec4 blurred = .25 * (
          textureLod(image, texCoord + delta, lens) +
          textureLod(image, texCoord - delta, lens) +
          textureLod(image, texCoord + vec2(delta.x, -delta.y), lens) +
          textureLod(image, texCoord + vec2(-delta.x, delta.y), lens)
        );
        vec4 finalColor = mix(sample0, blurred, coc * (.17 + .83 * smoothstep(.18, .65, sample0.a)));
        finalColor.rgb += halo.rgb * .13;
        finalColor.a += halo.a * .085;
        gl_FragColor = finalColor;
      }
    `,
      depthTest: false,
      depthWrite: false,
    }),
  )
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  return {
    image,
    resize(width: number, height: number) {
      pixel.set(1 / width, 1 / height)
      image.setSize(width, height)
    },
    render(renderer: WebGLRenderer) {
      renderer.setRenderTarget(null)
      renderer.render(plane, camera)
    },
    dispose() {
      plane.geometry.dispose()
      plane.material.dispose()
      image.dispose()
    },
  }
}

function buildGlass() {
  const scene = new Scene()
  const atoms = new InstancedMesh(
    new SphereGeometry(1, 40, 26),
    new ShaderMaterial({ vertexShader, fragmentShader, defines: { SPHERE: true } }),
    points.length,
  )
  const rods = new InstancedMesh(
    new CylinderGeometry(1, 1, 1, 24, 8, true),
    new ShaderMaterial({ vertexShader, fragmentShader }),
    bonds.length,
  )
  const matrix = new Matrix4()
  const axis = new Vector3(0, 1, 0)
  const neighbors: number[][] = [[], [], [], []]
  const atomGrade = points.map((point, i) => {
    const r = radius(i)
    atoms.setMatrixAt(i, matrix.makeScale(r, r, r).setPosition(point))
    const nearest = points
      .map((p, j) => ({ distance: p.distanceToSquared(point), j }))
      .sort((a, b) => a.distance - b.distance)
      .slice(1, 5)
    nearest.forEach(({ j }, k) => {
      const neighbor = points[j].clone().sub(point)
      neighbors[k].push(neighbor.x, neighbor.y, neighbor.z, radius(j))
    })
    return i < 2 ? 0 : i < 20 ? 1 : 2
  })
  atoms.geometry.setAttribute('grade', new InstancedBufferAttribute(new Float32Array(atomGrade), 1))
  neighbors.forEach((positions, i) => {
    atoms.geometry.setAttribute('neighbor' + i, new InstancedBufferAttribute(new Float32Array(positions), 4))
  })

  const rodGrade = bonds.map(([a, b], i) => {
    const r = b < 20 ? 0.08 : 0.051
    const offset = points[b].clone().sub(points[a])
    const midpoint = points[a].clone().lerp(points[b], 0.5)
    const scale = new Vector3(r, offset.length(), r)
    const rotation = new Quaternion().setFromUnitVectors(axis, offset.normalize())
    rods.setMatrixAt(i, matrix.compose(midpoint, rotation, scale))
    return 2
  })
  rods.geometry.setAttribute('grade', new InstancedBufferAttribute(new Float32Array(rodGrade), 1))
  scene.add(atoms, rods)
  return { scene, atoms, rods }
}

// Retain the same 3D camera and motion on devices without WebGL.
function drawCanvas(ctx: CanvasRenderingContext2D, scene: Scene, camera: PerspectiveCamera) {
  const { width, height } = ctx.canvas
  ctx.clearRect(0, 0, width, height)
  camera.updateMatrixWorld()
  const atoms = points.map((p, i) => {
    const pos = p.clone().applyQuaternion(scene.quaternion)
    const light = Math.min(1, 0.72 + 0.09 * pos.z)
    const r = (height * 0.5 * camera.projectionMatrix.elements[5] * radius(i)) / (camera.position.z - pos.z)
    const { x, y, z } = pos.project(camera)
    return { x: ((x + 1) * width) / 2, y: ((1 - y) * height) / 2, z, r, i, light }
  })
  for (const [a, b] of bonds) {
    ctx.globalAlpha = (atoms[a].light + atoms[b].light) / 2
    ctx.beginPath()
    ctx.moveTo(atoms[a].x, atoms[a].y)
    ctx.lineTo(atoms[b].x, atoms[b].y)
    ctx.lineWidth = atoms[b].r * 0.34
    ctx.strokeStyle = '#75a8c9aa'
    ctx.stroke()
    ctx.lineWidth *= 0.38
    ctx.strokeStyle = '#e0f8ff'
    ctx.stroke()
  }
  for (const { x, y, r, i, light } of atoms.sort((a, b) => b.z - a.z)) {
    ctx.globalAlpha = light
    const glass = ctx.createRadialGradient(x + 0.19 * r, y - 0.33 * r, 0, x, y, r)
    glass.addColorStop(0, '#031226')
    glass.addColorStop(0.45, i < 2 ? '#225e59' : '#092240')
    glass.addColorStop(0.77, i < 2 ? '#7fceaf' : i < 20 ? '#2a6a9b' : '#6885a1')
    glass.addColorStop(0.9, '#8accda')
    glass.addColorStop(0.94, '#154260')
    glass.addColorStop(1, '#f2feff')
    ctx.fillStyle = glass
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    const shine = ctx.createRadialGradient(x - 0.4 * r, y - 0.5 * r, 0, x - 0.4 * r, y - 0.5 * r, 0.57 * r)
    shine.addColorStop(0, '#ebffffdf')
    shine.addColorStop(1, '#9ad4ff00')
    ctx.fillStyle = shine
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x, y, r * 0.69, 3.35, 4.48)
    ctx.strokeStyle = '#f7f5ef'
    ctx.lineWidth = r * 0.1
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, y, r * 0.88, -0.37, 0.72)
    ctx.strokeStyle = '#ffe9c3'
    ctx.lineWidth = r * 0.055
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

export function createGlass(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext | null) {
  const renderer = gl ? new WebGLRenderer({ canvas, context: gl, alpha: true }) : null
  const ctx = gl ? null : canvas.getContext('2d')
  const model = gl ? buildGlass() : null
  const lens = gl ? buildLens() : null
  const scene = model?.scene ?? new Scene()
  const camera = new PerspectiveCamera(38, 1, 1, 45)
  const sample = new Vector3()
  const euler = scene.rotation
  euler.order = 'ZYX'

  return {
    resize(width: number, height: number, dpr: number) {
      const w = Math.round(width * dpr),
        h = Math.round(height * dpr)
      if (renderer) renderer.setSize(w, h, false)
      else {
        canvas.width = w
        canvas.height = h
      }
      lens?.resize(canvas.width, canvas.height)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    },
    draw(progress: number, time: number, pointerX: number, pointerY: number) {
      const theta = progress * Math.PI * 2
      // At each resting chapter the four rings run along a diagonal. Pass
      // through the upright pose between chapters, as the focus moves across.
      euler.x = 0.39 * Math.cos(theta - 0.99) + 0.091 * Math.sin(0.41 * time) + 0.16 * pointerY
      euler.y = -0.73 * Math.cos(theta * 0.73 - 0.44) + 0.091 * Math.sin(0.28 * time) + 0.16 * pointerX
      euler.z = 0.4 + 3.3 * progress - 0.365 * Math.sin(theta * 0.5625) + 0.033 * Math.sin(0.33 * time)
      camera.position.z = 18 - 1.4 * Math.sin(theta) ** 2
      // Camera dolly around the centre of the projected bounding box.
      let xMax = 0,
        yMax = 0,
        xMin = 0,
        yMin = 0
      points.forEach((point, i) => {
        const { x, y, z } = sample.copy(point).applyQuaternion(scene.quaternion)
        const k = 1 / (camera.position.z - z)
        const r = radius(i)
        xMin = Math.min(xMin, (x - r) * k)
        xMax = Math.max(xMax, (x + r) * k)
        yMin = Math.min(yMin, (y - r) * k)
        yMax = Math.max(yMax, (y + r) * k)
      })
      // A smooth maximum avoids a snap in the dolly at diagonal orientations.
      const span = (((xMax - xMin) / camera.aspect) ** 14 + (yMax - yMin) ** 14) ** (1 / 14)
      camera.zoom = (0.61 + 0.03 * Math.cos(2 * theta)) / span
      camera.updateProjectionMatrix()
      const projection = camera.projectionMatrix.elements
      projection[8] = (xMax + xMin) * 0.5 * projection[0]
      projection[9] = (yMax + yMin) * 0.5 * projection[5]
      if (ctx) drawCanvas(ctx, scene, camera)
      else if (renderer && lens) {
        renderer.setRenderTarget(lens.image)
        renderer.render(scene, camera)
        lens.render(renderer)
      }
    },
    dispose() {
      if (!model) return
      lens?.dispose()
      for (const mesh of [model.atoms, model.rods]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
        mesh.dispose()
      }
      renderer?.dispose()
    },
  }
}
