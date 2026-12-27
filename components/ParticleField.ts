import type { Matte } from './portraitScene'
import { cloudSize, type Exposure } from './treatmentScene'
import { numberCloud, softwareNumbers } from './stepParticles'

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
function cloud(count: number, waveOnly: boolean) {
  // A wave needs only four seeds per point, with no molecule or DNA poses.
  const step = waveOnly ? 4 : stride
  const buffer = new Float32Array(count * step)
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
  for (let i = 0; i < buffer.length; i += step) {
    buffer.set([random(), random(), random(), random()], i)
    if (waveOnly) continue
    hormone(estradiol, i + 4)
    hormone(testosterone, i + 11)
    helix(i + 18)
  }
  return buffer
}

const vertex = /* glsl */ `
precision highp float;
attribute vec4 seed, a, b, c;
#ifdef NUMERALS
attribute vec4 d, e, f;
#else
attribute vec3 an, bn, cn;
#ifndef WAVE_ONLY
attribute vec4 printPoint;
uniform float exposure;
#endif
#endif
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
  #ifdef NUMERALS
  // Every digit uses the opening camera, particle size, vortex and focus.
  float turn=min(floor(phase),4.);
  float transform=smoothstep(.25,.75,phase-turn-jitter);
  float loose=sin(3.14159265*transform);
  float span=min(viewport.x*mix(1.29,.98,smoothstep(230.,365.,viewport.x)),viewport.y*.82);
  float arrive=1.;
  float pin=.68+.8*z+1.06*pow(w,7.);
  float size=0.;
  vec4 stroke=turn<.5 ? mix(a,b,transform) :
              turn<1.5 ? mix(b,c,transform) :
              turn<2.5 ? mix(c,d,transform) :
              turn<3.5 ? mix(d,e,transform) : mix(e,f,transform);
  // A slow turn around the centerline makes the surface flow even at rest.
  float theta=y*6.2831853+x*3.+t;
  float cap=clamp((x-.96)/.04,0.,1.)-clamp((.04-x)/.04,0.,1.);
  vec3 normal=vec3(stroke.zw*cos(theta),sin(theta))*sqrt(max(0.,1.-cap*cap));
  normal.xy+=vec2(stroke.w,-stroke.z)*cap;
  vec3 body=vec3(stroke.xy,0.)+normal*(.069+.009*(w-.5));
  float rx=-.12+.125*sin(t*.85)+cursor.y*.135;
  float ry=.21*cos(t*.63)+cursor.x*.16-.14+.12*sin(phase*3.14);
  mat2 mx=rotate(rx),my=rotate(ry),mz=rotate(.04*sin(t));
  body.yz=mx*body.yz; body.xz=my*body.xz; body.xy=mz*body.xy;
  normal.yz=mx*normal.yz; normal.xz=my*normal.xz; normal.xy=mz*normal.xy;
  float nearPlane=.94+body.z*.58;
  vec2 position=body.xy*span*nearPlane;
  vec2 anchor=vec2(0.);
  #else
  // The right-hand edge lifts first. The last trailing points leave the
  // left edge as the portrait dissolves.
  float arrive=smoothstep(.045,.705,phase-.145*(1.-x)-.06*(z-.5));
  float transform=smoothstep(1.25,1.75,phase-jitter);
  float spiral=smoothstep(2.25,2.75,phase-jitter);
  float billow=sin(3.14159265*(arrive+transform+spiral));
  float loose=abs(billow);
  float distanceToPlane=mix(.72,.245+.077*smoothstep(620.,880.,viewport.y),mobile);
  float span=min(viewport.x*mix(.456,.875,mobile),viewport.y*distanceToPlane);

  // Overscan keeps both ends of the wave in view even at maximum drift.
  float u=x*1.16-.08+.026*sin(t+randomPhase);
  float v=(y-.5)*2.;
  float narrow=1.-smoothstep(.95,1.55,viewport.x/viewport.y);
  float wave=u*11.1-.86+.29*sin(.78*t);
  #ifdef WAVE_ONLY
  // Lift the outer edges and pass underneath the centered review and controls.
  float side=2.*u-1.;
  float line=.903-mix(.29,.10,mobile)*side*side+.05*sin(wave);
  float width=mix(.98,.55,mobile);
  #else
  float arc=.74+.096*sin(wave)-.14*smoothstep(.52,.8,u);
  arc-=.116*narrow*smoothstep(.38,.63,u);
  float belowCopy=smoothstep(-.065,.14,u)*(1.-smoothstep(.295,.47,u-.105*narrow));
  arc=mix(arc,.782+.055*sin(9.*u-.27+.25*sin(t)),belowCopy);
  float tall=1.-step(.70001,viewport.x/viewport.y);
  float line=mix(arc,.405+.094*tall+.021*sin(6.7*u-1.+.6*sin(t)),mobile);
  float width=mix(1.-.53*belowCopy,.36,mobile);
  #endif
  float angle=9.8*u-.88*sin(t*.82)+.91*v;
  float depth=v*sin(angle)+.32*cos(wave+t);
  float fog=smoothstep(.74,.98,w);
  float fold=.058*v*cos(angle)+.024*sin(15.*u+2.8*v+t*.84);
  float flutter=(z-.5)*(.005+.155*fog);
  float lift=width*(fold+flutter+.01*sin(t*1.6+u*8.));
  vec2 ribbon=vec2(u-.5,.5-line+lift)*viewport;
  ribbon+=cursor*depth*span*.018;
  vec3 silk=mix(vec3(.23,.63,.95),vec3(.38,.94,.81),smoothstep(-.87,.19,v+.37*sin(wave)));
  silk=mix(silk,vec3(.94,.99,1.),smoothstep(.05,.72,v+z*.43));
  float filament=.22+.78*pow(.5+.5*sin(42.*y+z*.44),3.);
  float edge=pow(abs(v),16.);
  silk=mix(silk,vec3(.94,1.,1.),edge);
  float silkyAlpha=(.54+.43*z)*max(edge,filament)*(1.-.52*fog);

  // A little free-floating dust in front of the wave adds depth. Keep it
  // away from the face and soften it behind the headline.
  float dust=1.-step(.026,w);
  if(dust>.5) {
    vec2 uv=vec2(u,y+.037*cos(t+randomPhase)+.011*sin(t*1.7+x*21.));
    #ifdef WAVE_ONLY
    float quiet=0.;
    #else
    float quiet=mix(1.-smoothstep(.39,.53,u),smoothstep(.5,.59,uv.y),mobile);
    #endif
    ribbon=(uv-.5)*viewport*vec2(1.,-1.)+cursor*(z-.5)*span*.058;
    depth=1.45*z;
    silk=mix(vec3(.51,.94,.92),vec3(.95,.99,1.),y);
    silkyAlpha=(.24+.58*gleam)*(1.-.72*quiet);
  }

  float pin=.68+.8*z+1.06*pow(w,7.);
  float size=(1.35*pin+2.4*star+.56*edge+dust*(1.3+z*3.))*mix(1.,.84,mobile);
  vec2 position=ribbon;
  focus=.64*abs(depth);
  ink=vec4(silk,silkyAlpha);
  #ifndef WAVE_ONLY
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
  position=mix(ribbon,target,arrive);
  vec2 anchor=viewport*mix(vec2(.24,-.03),vec2(0.,.216-.011*smoothstep(660.,890.,viewport.y)),mobile);
  #endif
  #endif
  #ifndef WAVE_ONLY
  // Particles leave their lattice along curled paths; the same offset
  // diminishes at either end so no velocity persists after a reversal.
  float orbit=1.570796*floor(z*4.)+phase*4.35+x*3.9+y*.21;
  vec2 vortex=vec2(cos(orbit),sin(orbit))*(.18+.33*x+.06*w)*span;
  #ifdef NUMERALS
  vortex.x*=min(1.,.85*viewport.x/span);
  #endif
  vortex.y*=mix(.65,1.,arrive);
  position=mix(position,anchor+vortex,.95*loose*loose);
  float haze=smoothstep(.937,.992,z);
  position+=vec2(sin(32.*x+t*.41),cos(22.*y+t*.35))*haze*arrive*span*.34;

  float light=max(0.,dot(normal,vec3(-.54,.74,.4)));
  float rim=pow(1.-min(1.,abs(normal.z)),2.);
  float glint=pow(max(0.,dot(normal,vec3(-.45,.64,.62))),10.);
  #ifdef NUMERALS
  // Navy shadows and teal highlights preserve depth against the white page.
  float spec=smoothstep(.15,.95,.5+.5*cos(x*8.+.4*t));
  vec3 tint=mix(vec3(.025,.14,.28),vec3(.01,.48,.54),spec);
  vec3 color=mix(tint,vec3(.08,.64,.84),light*.48)+vec3(.28,.48,.44)*(star+glint);
  color=mix(color,vec3(.015,.11,.22),rim*.68);
  float alpha=(.54+.46*gleam)*(.54+.46*smoothstep(-.65,.12,normal.z))*(1.-.74*haze);
  size=(1.65*pin+1.83*star)*nearPlane;
  focus=1.7*abs(body.z)+.75*haze;
  ink=vec4(mix(color,tint,loose*.8),alpha);
  #else
  vec3 primary=mix(vec3(.32,.72,1.),vec3(.67,.91,1.),beam);
  vec3 tint=mix(primary,vec3(.34,1.,.77),spec);
  vec3 color=tint*(.43+.69*light+.88*rim)+.8*glint+vec3(.23,.33,.4)*rim;
  color+=vec3(.66,.78,.85)*(star+.24*smoothstep(.92,1.,w));
  color*=.97+body.z*.096+.12*gleam+.13*spiral;
  float fogAlpha=1.-.68*haze;
  float alpha=(.64+.36*gleam)*(.37+.63*smoothstep(-.53,.04,normal.z))*fogAlpha;
  size=mix(size,(1.56*pin+1.83*star)*nearPlane,arrive);
  focus=mix(focus,.2*abs(body.z)+.7*haze,arrive);
  ink=mix(ink,vec4(color,alpha),arrive);
  ink=mix(ink,vec4(mix(tint,vec3(1.),z),.78),loose*.85);

  // Fly through the model into the contours of the next shot. Depth staggers
  // the arrival of each point, then the photographic highlights take over.
  if (exposure > 0.) {
    float land = smoothstep(.025, .49, exposure + jitter * .32);
    float flight = 4. * land * (1. - land);
    vec2 frame = printPoint.xy * vec2(viewport.x, viewport.x / 2.35);
    frame.y += viewport.y * mix(0., .245, mobile);
    float depth = .28 * body.z + z - .5;
    vec2 ray = position - anchor;
    ray = rotate(flight * (.45 + .35 * depth)) * ray;
    position = mix(position, frame, land) + flight * ray * (.36 + .22 * depth);
    position += flight * span * .04 * vec2(sin(orbit),cos(orbit));
    vec3 sunlight = mix(vec3(.66,.86,.98),vec3(1.,.79,.54),clamp(printPoint.w+.28,0.,1.));
    ink.rgb = mix(ink.rgb, sunlight * (.68 + printPoint.z), land);
    ink.a *= (1. - smoothstep(.66,.99,exposure + .05 * jitter)) * (1. - .56 * flight);
    size = mix(size, .84 + 1.3 * printPoint.z, land) + flight * 3.8 * star;
    focus = mix(focus, .03, land) + .42 * flight * abs(depth);
  }
  #endif
  #endif
  size*=clamp(span/580.,.55,1.5);
  focus=smoothstep(.31,1.,focus);
  size+=focus*2.8;
  position+=vec2(cos(randomPhase+t),sin(randomPhase+t))*span*.00085;
  ink.a*=1.-.8*focus;
  gl_Position=vec4(position*2./viewport,0.,1.);
  gl_PointSize=clamp(size*dpi,1.,19.);
  #ifndef WAVE_ONLY
  #ifdef NUMERALS
  vec2 edgeFade=smoothstep(vec2(.41),vec2(.5),abs(position/viewport));
  ink.a*=1.-max(edgeFade.x,edgeFade.y);
  if (bloom>.5) {
    gl_PointSize=clamp(size*dpi*12.,5.,66.);
    focus=1.;
    ink=vec4(tint,ink.a*(.046+.14*star));
  }
  #else
  // The left edge passes behind the care text during the first turn.
  if (phase>.26 && phase<.76) {
    vec2 uv=.5+position/viewport*vec2(1.,-1.);
    float behindText=(1.-mobile)*(1.-smoothstep(.37,.53,uv.x));
    ink.a*=1.-.87*behindText*smoothstep(.26,.36,phase)*(1.-smoothstep(.57,.76,phase));
  }
  if (bloom>.5) {
    gl_PointSize=clamp(size*dpi*(11.+3.*spec+2.*spiral),5.,66.);
    focus=1.;
    ink=vec4(tint*(.66+rim*.45),ink.a*(.061+.14*star+.019*spec+.018*spiral)*arrive);
  }
  #endif
  #endif
}
`

const fragment = /* glsl */ `
precision mediump float;
uniform sampler2D portrait;
uniform vec4 bounds;
uniform float cover;
varying mediump vec4 ink;
varying mediump float focus;
void main(){
  vec2 point=2.*gl_PointCoord-1.;
  float dist=dot(point,point);
  float strength=1.-smoothstep(.06,1.,dist);
  float softness=exp(-dist*4.);
  float alpha = ink.a*mix(strength,softness,focus);
  #ifndef WAVE_ONLY
  #ifndef NUMERALS
  if (cover>0.) {
    vec2 uv=(gl_FragCoord.xy-bounds.xy)*bounds.zw;
    alpha *= 1. - cover * texture2D(portrait,uv).a;
  }
  #endif
  #endif
  gl_FragColor=vec4(ink.rgb,alpha);
}
`

export function createField(canvas: HTMLCanvasElement, mode: 'wave' | 'opening' | 'numbers') {
  const waveOnly = mode === 'wave'
  const numbers = mode === 'numbers'
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
  })
  if (!gl) return numbers ? softwareNumbers(canvas) : softwareField(canvas, waveOnly)
  const defines = numbers ? '#define NUMERALS\n' : waveOnly ? '#define WAVE_ONLY\n' : ''
  const prog = gl.createProgram()!
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, defines + src)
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
  const count = cloudSize
  const points = numbers ? numberCloud(count) : cloud(count, waveOnly)
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
  let offset = 0
  const attributes = numbers
    ? ['seed', 'a', 'b', 'c', 'd', 'e', 'f']
    : waveOnly
      ? ['seed']
      : ['seed', 'a', 'an', 'b', 'bn', 'c', 'cn']
  for (const name of attributes) {
    const index = gl.getAttribLocation(prog, name)
    const size = name.length === 2 ? 3 : 4
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, (points.length / count) * 4, offset * 4)
    offset += size
  }
  const uniform = (name: string) => gl.getUniformLocation(prog, name)
  const exposure = uniform('exposure')
  const print = mode === 'opening' ? gl.createBuffer() : null
  let previous: Float32Array | undefined
  if (print) {
    const index = gl.getAttribLocation(prog, 'printPoint')
    gl.bindBuffer(gl.ARRAY_BUFFER, print)
    gl.bufferData(gl.ARRAY_BUFFER, count * 16, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index, 4, gl.FLOAT, false, 16, 0)
  }
  const texture = mode === 'opening' ? gl.createTexture() : null
  if (texture) {
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.uniform1i(uniform('portrait'), 0)
  }
  const bounds = uniform('bounds'),
    cover = uniform('cover')
  let uploaded: HTMLCanvasElement | undefined
  let pixelRatio = 1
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
    resize(width: number, height: number, scale: number, image?: HTMLCanvasElement) {
      pixelRatio = scale
      if (image && uploaded !== image) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
        uploaded = image
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(viewport, width, height)
      gl.uniform1f(mobile, width <= 760 ? 1 : 0)
      gl.uniform1f(dpi, scale)
      quantity = width <= (numbers ? 430 : 760) ? 15800 : count
    },
    draw(progress: number, seconds: number, x: number, y: number, mask?: Matte, shot?: Exposure) {
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (print) {
        if (shot?.points && shot.points !== previous) {
          gl.bindBuffer(gl.ARRAY_BUFFER, print)
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, shot.points)
          previous = shot.points
        }
        gl.uniform1f(exposure, shot?.points ? shot.progress : 0)
      }
      if (mask) gl.uniform1f(cover, mask.opacity)
      if (mask && mask.opacity > 0) {
        // The texture's origin is at the top, WebGL fragment coordinates start at the bottom.
        gl.uniform4f(
          bounds,
          mask.x * pixelRatio,
          canvas.height - mask.y * pixelRatio,
          1 / (mask.width * pixelRatio),
          -1 / (mask.height * pixelRatio),
        )
      }
      gl.uniform1f(phase, progress)
      gl.uniform1f(time, seconds)
      gl.uniform2f(cursor, x, -y)
      if (numbers || progress > 0.2) {
        gl.uniform1f(bloom, 1)
        gl.drawArrays(gl.POINTS, 0, Math.floor(quantity / 4))
      }
      gl.uniform1f(bloom, 0)
      gl.drawArrays(gl.POINTS, 0, quantity)
    },
    dispose() {
      gl.deleteBuffer(print)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(prog)
    },
  }
}

// A small orthographic projection lets browsers with hardware acceleration
// disabled scrub through the same cloud. Only the opening needs an idle loop.
function softwareField(canvas: HTMLCanvasElement, waveOnly: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const data = cloud(9800, waveOnly)
  const step = waveOnly ? 4 : stride
  let width = 0,
    height = 0,
    narrow = 0,
    last = -1,
    lastTime = -1,
    t = 0
  function smoothstep(start: number, end: number, x: number) {
    const f = Math.max(0, Math.min(1, (x - start) / (end - start)))
    return f * f * (3 - 2 * f)
  }
  function project(i: number, phase: number, span: number, mobile: boolean) {
    if (phase === 0) {
      const x = data[i] * 1.16 - 0.08 + 0.026 * Math.sin(t + data[i + 2] * tau)
      const y = 2 * data[i + 1] - 1
      if (data[i + 3] < 0.026)
        return [width * x, height * (data[i + 1] + 0.037 * Math.cos(t + data[i + 2] * tau))]
      let line = (width / height <= 0.7 ? 0.499 : 0.405) + 0.021 * Math.sin(6.7 * x - 1 + 0.6 * Math.sin(t))
      let spread = 0.36
      if (waveOnly) {
        const wave = x * 11.1 - 0.86 + 0.29 * Math.sin(0.78 * t)
        line = 0.903 - (mobile ? 0.1 : 0.29) * (2 * x - 1) ** 2 + 0.05 * Math.sin(wave)
        spread = mobile ? 0.55 : 0.98
      } else if (!mobile) {
        const wave = x * 11.1 - 0.86 + 0.29 * Math.sin(0.78 * t)
        const belowCopy = smoothstep(-0.065, 0.14, x) * (1 - smoothstep(0.295, 0.47, x - 0.105 * narrow))
        line = 0.74 + 0.096 * Math.sin(wave) - 0.14 * smoothstep(0.52, 0.8, x)
        line -= 0.116 * narrow * smoothstep(0.38, 0.63, x)
        line += belowCopy * (0.782 + 0.055 * Math.sin(9 * x - 0.27 + 0.25 * Math.sin(t)) - line)
        spread = 1 - 0.53 * belowCopy
      }
      const fold = y * 0.058 * Math.cos(9.8 * x - 0.88 * Math.sin(t * 0.82) + 0.91 * y)
      const breeze = 0.024 * Math.sin(15 * x + 2.8 * y + 0.84 * t)
      const scatter = (data[i + 2] - 0.5) * (0.007 + 0.12 * data[i + 3] ** 6)
      return [width * x, height * (line - (fold + breeze + scatter) * spread)]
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
      narrow = 1 - smoothstep(0.95, 1.55, w / h)
      last = -1
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    },
    draw(progress: number, seconds: number, _x: number, _y: number, mask?: Matte, shot?: Exposure) {
      const tick = progress < 0.9 ? Math.floor(seconds * 24) : 0
      if (!shot?.progress && Math.round(progress * 90) === last && tick === lastTime) return
      last = Math.round(progress * 90)
      lastTime = tick
      t = seconds * 0.34
      ctx.clearRect(0, 0, width, height)
      const mobile = width <= 760
      const span = Math.min(width * (mobile ? 0.875 : 0.456), height * (mobile ? 0.287 : 0.72))
      const from = Math.min(2, Math.floor(progress))
      const phase = Math.round(progress)
      const land = shot?.points ? smoothstep(0.025, 0.8, shot.progress) : 0
      for (let i = 0; i < data.length; i += step) {
        const delay = from ? 0.2 : 0.045 + 0.145 * (1 - data[i])
        const mix = smoothstep(0, from ? 0.6 : 0.66, progress - from - delay)
        const [ax, ay] = project(i, from, span, mobile)
        const [bx, by] = mix ? project(i, from + 1, span, mobile) : [ax, ay]
        const tint = phase ? data[i + 7 + 7 * (phase - 1)] : 0
        const size = (0.8 + data[i + 2] * 1.9) * Math.min(1.45, span / 570)
        ctx.globalAlpha = (from ? 0.88 : 0.47 + 0.41 * mix) * (0.37 + 0.63 * data[i + 3])
        ctx.fillStyle = !phase
          ? data[i + 1] > 0.46
            ? '#ffffff'
            : '#73dcd4'
          : tint === 1
            ? '#5ce5c4'
            : tint === 2
              ? '#eaf6ff'
              : '#87cbff'
        let px = ax + mix * (bx - ax)
        let py = ay + mix * (by - ay)
        if (shot?.points && land > 0) {
          const j = (i / step) * 4
          px += land * ((0.5 + shot.points[j]) * width - px)
          py += land * ((mobile ? 0.255 : 0.5) * height - (shot.points[j + 1] * width) / 2.35 - py)
          ctx.globalAlpha *= 1 - smoothstep(0.66, 0.99, shot.progress)
          if (land > 0.55) ctx.fillStyle = shot.points[j + 3] > 0 ? '#f8ddb8' : '#bfdded'
        }
        ctx.fillRect(px, py, size, size)
      }
      if (mask && mask.opacity > 0) {
        ctx.globalAlpha = mask.opacity
        ctx.globalCompositeOperation = 'destination-out'
        ctx.drawImage(mask.image, mask.x, mask.y, mask.width, mask.height)
        ctx.globalCompositeOperation = 'source-over'
      }
    },
    dispose() {},
  }
}
