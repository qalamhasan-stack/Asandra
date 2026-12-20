// First 3D conformers, heavy atoms only, rounded to 0.001 angstroms. Both
// oxygens precede carbon atoms. Each connection is one illustrative bond.
// https://pubchem.ncbi.nlm.nih.gov/compound/5757
// https://pubchem.ncbi.nlm.nih.gov/compound/6013
const estradiol = {
  atoms: [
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
  ],
  bonds: [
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
  ],
}
const testosterone = {
  atoms: [
    [-5.169, 1.064, 0.361],
    [5.593, -0.143, 0.967],
    [-1.999, -0.736, 0.356],
    [-2.781, 0.55, 0.027],
    [-0.621, -0.777, -0.313],
    [0.214, 0.446, 0.182],
    [1.674, 0.472, -0.417],
    [-1.99, 1.742, 0.581],
    [-0.56, 1.783, 0.014],
    [-4.093, 0.244, 0.774],
    [-3.002, -1.848, 0.063],
    [0.117, -2.083, 0.007],
    [-4.359, -1.243, 0.468],
    [2.327, -0.904, -0.237],
    [1.499, -2.105, -0.632],
    [-3.059, 0.769, -1.482],
    [2.494, 1.554, 0.343],
    [1.673, 0.812, -1.925],
    [3.996, 1.437, 0.137],
    [3.576, -1.089, 0.221],
    [4.47, 0.057, 0.507],
  ],
  bonds: [
    [0, 9],
    [1, 20],
    [2, 3],
    [2, 4],
    [2, 10],
    [3, 7],
    [3, 9],
    [3, 15],
    [4, 5],
    [4, 11],
    [5, 6],
    [5, 8],
    [6, 13],
    [6, 16],
    [6, 17],
    [7, 8],
    [9, 12],
    [10, 12],
    [11, 14],
    [13, 14],
    [13, 19],
    [16, 18],
    [18, 20],
    [19, 20],
  ],
}

const tau = 2 * Math.PI
const stride = 25

// Each speck has permanent coordinates in every pose. Rewinding scroll
// retraces the same arcs without storing frames or simulating backwards.
function cloud(count: number) {
  const buffer = new Float32Array(count * stride)
  let seed = 990
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const scatter = () => random() + random() + random() - 1.5
  function hormone(model: typeof estradiol, base: number) {
    const { atoms, bonds } = model
    const angle = tau * random()
    let x, y, z, nx, ny, nz, tint
    if (random() < 0.75) {
      const index = Math.floor(random() * atoms.length)
      const center = atoms[index]
      tint = index < 2 ? 1 : 0
      const radius = (tint ? 0.565 : 0.464) + scatter() * 0.019
      nz = random() * 2 - 1
      const xy = Math.sqrt(1 - nz * nz)
      nx = Math.cos(angle) * xy
      ny = Math.sin(angle) * xy
      x = center[0] + radius * nx
      y = center[1] + radius * ny
      z = center[2] + radius * nz
    } else {
      const [i, j] = bonds[Math.floor(random() * bonds.length)]
      const a = atoms[i],
        b = atoms[j]
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        dz = b[2] - a[2]
      const len = Math.hypot(dx, dy, dz),
        xy = Math.hypot(dx, dy)
      // Orthonormal ring perpendicular to the bond axis
      const u = Math.cos(angle) / xy,
        v = Math.sin(angle) / len
      nx = -u * dy - (v * dx * dz) / xy
      ny = u * dx - (v * dy * dz) / xy
      nz = v * xy
      const r = 0.066 + scatter() * 0.025
      const along = 0.27 + random() * 0.46
      x = a[0] + dx * along + nx * r
      y = a[1] + dy * along + ny * r
      z = a[2] + dz * along + nz * r
      tint = 2
    }
    buffer.set([x + (model === estradiol ? 0.37 : -0.2), y + 0.05, z, tint, nx, ny, nz], base)
  }

  function helix(base: number) {
    const backbone = random() < 0.715
    const side = random() < 0.5 ? 1 : -1
    const u = backbone ? random() : Math.floor(random() * 25) / 24
    const theta = 2.27 * tau * (u - 0.5) + 0.25
    const c = Math.cos(theta),
      s = Math.sin(theta)
    const radius = backbone ? 1.74 * side : 3.46 * (random() - 0.5)
    const q = random() * tau,
      swirl = Math.cos(q),
      height = Math.sin(q)
    const nx = swirl * c - height * s * 0.94
    const ny = -height * 0.39 * side
    const nz = swirl * s + height * c * 0.94
    const r = backbone ? 0.256 + 0.115 * scatter() : 0.05 + 0.05 * scatter()
    const band = backbone ? (side === 1 ? 1 : 0) : 2
    buffer.set([c * radius + r * nx, 10.7 * (u - 0.5) + r * ny, s * radius + r * nz, band, nx, ny, nz], base)
  }
  for (let i = 0; i < buffer.length; i += stride) {
    buffer.set([random(), random(), random(), random()], i)
    hormone(estradiol, i + 4)
    hormone(testosterone, i + 11)
    helix(i + 18)
  }
  return buffer
}

const vertex = /* glsl */ `
precision highp float;
attribute vec4 seed, a, b, c;
attribute vec3 an, bn, cn;
uniform vec2 viewport, cursor;
uniform float time, phase, dpi, mobile, bloom;
varying mediump vec4 ink;
varying mediump float focus;

mat2 rotate(float t) {
  float x=cos(t), y=sin(t);
  return mat2(x,y,-y,x);
}

void main(){
  float t=time*.34;
  float x=seed.x, y=seed.y, z=seed.z, w=seed.w;
  float randomPhase=z*6.2831853;
  float gleam=.5+.5*cos(17.*x+5.*y+t*(3.+z));
  float star=pow(gleam,7.)*smoothstep(.91,1.,w);
  float jitter=(z-.5)*.095+(x-.5)*.112;
  float arrive=smoothstep(.11,.84,phase-jitter);
  float transform=smoothstep(1.25,1.75,phase-jitter);
  float spiral=smoothstep(2.25,2.75,phase-jitter);
  float billow=sin(3.14159265*(arrive+transform+spiral));
  float loose=abs(billow);
  float distanceToPlane=mix(.72,.245+.077*smoothstep(620.,880.,viewport.y),mobile);
  float span=min(viewport.x*mix(.456,.875,mobile),viewport.y*distanceToPlane);

  // Fine undulating filaments in perspective, curving up around the subject.
  // The surface folds over itself as the angle of its cross section changes.
  float u=x+.018*sin(t+randomPhase);
  float v=(y-.5)*2.;
  float wave=6.7*u-.62*sin(t*.79);
  float curve=sin(wave+.52*v+.28*sin(t))*.052+.163*pow(max(0.,u),3.);
  float tilt=cos(6.3*u+1.-.9*sin(t*.66));
  float spread=sin(v*1.5)*tilt*.047+v*v*.02;
  float depth=v*sin(wave+.73)+.4*cos(u*12.+t);
  float fog=smoothstep(.78,.98,w);
  float flutter=(z-.5)*(.004+.095*fog);
  float drift=span*(.009*sin(t*2.+u*8.)+cursor.y*.016);
  vec2 ribbon=vec2(mix(.35,.50,mobile)+(u-.53)*mix(.7,1.25,mobile)+.37*(1.-mobile),
     mix(-.295,.011,mobile)+(curve+spread+flutter)*mix(1.,.415,mobile))*viewport;
  ribbon+=vec2(.008*cursor.x*depth*span,drift);
  ribbon.x-=viewport.x*.5;
  float fade=smoothstep(0.,.29,x+mobile);
  vec3 silk=mix(vec3(.055,.242,.468),vec3(.10,.65,.67),smoothstep(-.82,.1,v+.32*sin(wave)));
  silk=mix(silk,vec3(.99,1.,1.),smoothstep(-.17,.15,v+z*.36-.28));
  float filament=.26+.74*pow(.5+.5*sin(42.*y+z*.44),3.);
  float edge=pow(abs(v),16.);
  silk=mix(silk,vec3(.94,1.,1.),edge);
  float silkyAlpha=(.51+.43*z)*max(edge,filament)*fade*(1.-.57*fog);

  // A shallow arc across the molecule maintains readable rings, then the
  // helix turns on its own axis. Scroll controls all large rotations.
  float turn=phase-1.;
  float rx=-.24+.125*sin(t*.85)+cursor.y*.135+.18*sin(phase*3.14);
  float ry=.165*cos(t*.63)+cursor.x*.16-.2+.42*turn;
  float rz=mix(.84,-.76,transform)+.11*turn+.04*sin(t);
  mat2 mx=rotate(rx),my=rotate(ry),mz=rotate(rz);
  vec4 body=mix(a,b,transform);
  vec3 normal=mix(an,bn,transform);
  body.yz=mx*body.yz; body.xz=my*body.xz; body.xy=mz*body.xy;
  normal.yz=mx*normal.yz;normal.xz=my*normal.xz;normal.xy=mz*normal.xy;
  vec4 dna=c; vec3 dn=cn;
  my=rotate(.62*t+cursor.x*.28+turn*2.);
  mz=rotate(mix(-.57,-.83,mobile)+.06*sin(t));
  dna.xz=my*dna.xz;dna.yz=mx*dna.yz;dna.xy=mz*dna.xy;
  dn.xz=my*dn.xz;dn.yz=mx*dn.yz;dn.xy=mz*dn.xy;
  body=mix(body,dna,spiral);
  normal=mix(normal,dn,spiral);
  float spec=smoothstep(0.,1.,body.w)*(1.-smoothstep(1.,2.,body.w));
  float beam=smoothstep(1.3,2.,body.w);
  float nearPlane=.91+body.z*.058;
  vec2 target=body.xy*span*.097*nearPlane;
  target+=viewport*mix(vec2(.24,-.03),vec2(0.,.216-.011*smoothstep(660.,890.,viewport.y)),mobile);
  vec2 position=mix(ribbon,target,arrive);
  // Particles leave their lattice along curled paths; the same offset
  // diminishes at either end so no velocity persists after a reversal.
  float orbit=1.570796*floor(z*4.)+phase*5.+x*3.9+y*.21;
  vec2 vortex=vec2(cos(orbit),sin(orbit))*(.18+.33*x+.06*w)*span;
  vec2 anchor=viewport*mix(vec2(.24,-.03),vec2(0.,.216-.011*smoothstep(660.,890.,viewport.y)),mobile);
  position=mix(position,anchor+vortex,.90*loose*loose);
  float haze=smoothstep(.937,.992,z);
  position+=vec2(sin(32.*x+t*.41),cos(22.*y+t*.35))*haze*arrive*span*.34;

  float light=max(0.,dot(normal,vec3(-.54,.74,.4)));
  float rim=pow(1.-min(1.,abs(normal.z)),2.);
  float glint=pow(max(0.,dot(normal,vec3(-.45,.64,.62))),10.);
  vec3 primary=mix(vec3(.32,.72,1.),vec3(.67,.91,1.),beam);
  vec3 tint=mix(primary,vec3(.34,1.,.77),spec);
  vec3 color=tint*(.43+.69*light+.88*rim)+.8*glint+vec3(.23,.33,.4)*rim;
  color+=vec3(.66,.78,.85)*(star+.24*smoothstep(.92,1.,w));
  color*=.97+body.z*.096+.12*gleam+.13*spiral;
  float fogAlpha=1.-.68*haze;
  float alpha=(.64+.36*gleam)*(.37+.63*smoothstep(-.53,.04,normal.z))*fogAlpha;
  float pin=.68+.8*z+1.06*pow(w,7.);
  float size=mix(1.35*pin+2.4*star+.56*edge, (1.56*pin+1.83*star)*nearPlane,arrive);
  size*=clamp(span/580.,.55,1.5);
  focus=mix(.64*abs(depth),.2*abs(body.z)+.7*haze,arrive);
  focus=smoothstep(.31,1.,focus);
  size+=focus*2.8;
  position+=vec2(cos(randomPhase+t),sin(randomPhase+t))*span*.00085;
  ink=vec4(mix(silk,color,arrive),mix(silkyAlpha,alpha,arrive));
  ink=mix(ink,vec4(mix(tint,vec3(1.),z),.78),loose*.85);
  ink.a*=1.-.8*focus;
  gl_Position=vec4(position*2./viewport,0.,1.);
  gl_PointSize=clamp(size*dpi,1.,19.);
  if (bloom>.5) {
    gl_PointSize=clamp(size*dpi*(11.+3.*spec+2.*spiral),5.,66.);
    focus=1.;
    ink=vec4(tint*(.66+rim*.45),ink.a*(.061+.14*star+.019*spec+.018*spiral)*arrive);
  }
}
`

const fragment = /* glsl */ `
precision mediump float;
varying mediump vec4 ink;
varying mediump float focus;
void main(){
  vec2 point=2.*gl_PointCoord-1.;
  float dist=dot(point,point);
  float strength=1.-smoothstep(.06,1.,dist);
  float softness=exp(-dist*4.);
  gl_FragColor=vec4(ink.rgb,ink.a*mix(strength,softness,focus));
}
`

export function createField(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
  })
  if (!gl) return softwareField(canvas)
  const prog = gl.createProgram()!
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) ?? 'Particle shader compilation failed')
    gl.attachShader(prog, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(prog) ?? 'Particle shader link failed')
  gl.useProgram(prog)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  const count = 30000
  gl.bufferData(gl.ARRAY_BUFFER, cloud(count), gl.STATIC_DRAW)
  let offset = 0
  for (const name of ['seed', 'a', 'an', 'b', 'bn', 'c', 'cn']) {
    const index = gl.getAttribLocation(prog, name)
    const size = name.length === 2 ? 3 : 4
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride * 4, offset * 4)
    offset += size
  }
  const uniform = (name: string) => gl.getUniformLocation(prog, name)
  const viewport = uniform('viewport'),
    phase = uniform('phase'),
    cursor = uniform('cursor'),
    time = uniform('time'),
    mobile = uniform('mobile'),
    dpi = uniform('dpi'),
    bloom = uniform('bloom')
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  let quantity = count
  return {
    resize(width: number, height: number, scale: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(viewport, width, height)
      gl.uniform1f(mobile, width <= 760 ? 1 : 0)
      gl.uniform1f(dpi, scale)
      quantity = width <= 760 ? 15800 : count
    },
    draw(progress: number, seconds: number, x: number, y: number) {
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(phase, progress)
      gl.uniform1f(time, seconds)
      gl.uniform2f(cursor, x, -y)
      if (progress > 0.2) {
        gl.uniform1f(bloom, 1)
        gl.drawArrays(gl.POINTS, 0, Math.floor(quantity / 4))
      }
      gl.uniform1f(bloom, 0)
      gl.drawArrays(gl.POINTS, 0, quantity)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(prog)
    },
  }
}

// A small orthographic projection lets browsers with hardware acceleration
// disabled scrub through the same cloud. Redraw only when progress changes.
function softwareField(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const data = cloud(9800)
  let width = 0,
    height = 0,
    last = -1
  function project(i: number, phase: number, span: number, mobile: boolean) {
    if (phase === 0) {
      const x = data[i],
        y = data[i + 1] - 0.5
      const wave = x * 6.7
      return [
        width * ((mobile ? 0.5 : 0.72) + (x - 0.53) * (mobile ? 1.25 : 0.7)),
        height *
          ((mobile ? 0.49 : 0.8) -
            (0.059 * Math.sin(wave + y) + 0.155 * x ** 3 + y * 0.1 * Math.cos(wave + 1)) *
              (mobile ? 0.4 : 1)),
      ]
    }
    const k = i + 4 + 7 * (phase - 1)
    const angle = phase === 1 ? 0.84 : phase === 2 ? -0.64 : -0.61
    const scale = span * (0.088 + 0.005 * data[k + 2])
    const x = data[k] + 0.13 * data[k + 2],
      y = data[k + 1]
    return [
      width * (mobile ? 0.5 : 0.74) + scale * (x * Math.cos(angle) - y * Math.sin(angle)),
      height * (mobile ? 0.287 : 0.53) - scale * (y * Math.cos(angle) + x * Math.sin(angle)),
    ]
  }
  return {
    resize(w: number, h: number, dpr: number) {
      width = w
      height = h
      last = -1
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    },
    draw(progress: number) {
      if (Math.round(progress * 90) === last) return
      last = Math.round(progress * 90)
      ctx.clearRect(0, 0, width, height)
      const mobile = width <= 760
      const span = Math.min(width * (mobile ? 0.875 : 0.456), height * (mobile ? 0.287 : 0.72))
      const from = Math.min(2, Math.floor(progress))
      const amount = Math.max(0, Math.min(1, (progress - from - 0.2) / 0.6))
      const mix = amount * amount * (3 - 2 * amount)
      const phase = Math.round(progress)
      for (let i = 0; i < data.length; i += stride) {
        const [ax, ay] = project(i, from, span, mobile)
        const [bx, by] = project(i, from + 1, span, mobile)
        const tint = phase ? data[i + 7 + 7 * (phase - 1)] : 0
        const size = (0.8 + data[i + 2] * 1.9) * Math.min(1.45, span / 570)
        ctx.globalAlpha = (phase ? 0.88 : 0.47) * (0.37 + 0.63 * data[i + 3])
        ctx.fillStyle = !phase
          ? data[i + 1] > 0.46
            ? '#ffffff'
            : '#166390'
          : tint === 1
            ? '#5ce5c4'
            : tint === 2
              ? '#eaf6ff'
              : '#87cbff'
        ctx.fillRect(ax + mix * (bx - ax), ay + mix * (by - ay), size, size)
      }
    },
    dispose() {},
  }
}
