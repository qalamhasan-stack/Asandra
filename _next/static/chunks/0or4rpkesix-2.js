(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,8128,a=>{"use strict";var b=a.i(43476),c=a.i(22016),d=a.i(56420);let e={name:"arrow-down",size:24,node:[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]};e.node;let f=(0,d.f)(e),g={name:"arrow-up",size:24,node:[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]};g.node;let h=(0,d.f)(g);var i=a.i(68877);let j={name:"pause",size:24,node:[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1",key:"kaeet6"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1",key:"1wsw3u"}]]};j.node;let k=(0,d.f)(j);var l=a.i(21357);let m={name:"volume-2",size:24,node:[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]]};m.node;let n=(0,d.f)(m),o={name:"volume-x",size:24,node:[["path",{d:"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z",key:"1p7khw"}],["path",{d:"m16.5 14.5 5-5",key:"cul3yw"}],["path",{d:"m16.5 9.5 5 5",key:"1akey5"}]]};o.node;let p=(0,d.f)(o);var q=a.i(63676),r=a.i(71645);let s={atoms:[[5.061,1.15,.267],[-5.857,.148,.439],[2.664,.584,.148],[1.984,-.695,-.379],[.515,-.78,.035],[-.246,.436,-.575],[4.095,.335,-.367],[1.955,1.793,-.475],[2.944,-1.806,.038],[.44,1.776,-.195],[4.337,-1.161,-.088],[-.154,-2.073,-.435],[2.665,.731,1.691],[-1.74,.364,-.267],[-1.569,-2.159,.131],[-2.353,-.874,.022],[-2.555,1.506,-.351],[-3.737,-.93,.269],[-3.929,1.436,-.112],[-4.52,.219,.203]],bonds:[[0,6],[1,19],[2,3],[2,6],[2,7],[2,12],[3,4],[3,8],[4,5],[4,11],[5,9],[5,13],[6,10],[7,9],[8,10],[11,14],[13,15],[13,16],[14,15],[15,17],[16,18],[17,19],[18,19]]},t={atoms:[[-5.169,1.064,.361],[5.593,-.143,.967],[-1.999,-.736,.356],[-2.781,.55,.027],[-.621,-.777,-.313],[.214,.446,.182],[1.674,.472,-.417],[-1.99,1.742,.581],[-.56,1.783,.014],[-4.093,.244,.774],[-3.002,-1.848,.063],[.117,-2.083,.007],[-4.359,-1.243,.468],[2.327,-.904,-.237],[1.499,-2.105,-.632],[-3.059,.769,-1.482],[2.494,1.554,.343],[1.673,.812,-1.925],[3.996,1.437,.137],[3.576,-1.089,.221],[4.47,.057,.507]],bonds:[[0,9],[1,20],[2,3],[2,4],[2,10],[3,7],[3,9],[3,15],[4,5],[4,11],[5,6],[5,8],[6,13],[6,16],[6,17],[7,8],[9,12],[10,12],[11,14],[13,14],[13,19],[16,18],[18,20],[19,20]]},u=2*Math.PI;function v(a){let b=new Float32Array(25*a),c=990,d=()=>(c=Math.imul(1664525,c)+0x3c6ef35f>>>0)/0x100000000,e=()=>d()+d()+d()-1.5;function f(a,c){let f,g,h,i,j,k,l,{atoms:m,bonds:n}=a,o=u*d();if(.75>d()){let a=Math.floor(d()*m.length),b=m[a],c=((l=+(a<2))?.565:.464)+.019*e(),n=Math.sqrt(1-(k=2*d()-1)*k);i=Math.cos(o)*n,j=Math.sin(o)*n,f=b[0]+c*i,g=b[1]+c*j,h=b[2]+c*k}else{let[a,b]=n[Math.floor(d()*n.length)],c=m[a],p=m[b],q=p[0]-c[0],r=p[1]-c[1],s=p[2]-c[2],t=Math.hypot(q,r,s),u=Math.hypot(q,r),v=Math.cos(o)/u,w=Math.sin(o)/t;i=-v*r-w*q*s/u,j=v*q-w*r*s/u,k=w*u;let x=.066+.025*e(),y=.27+.46*d();f=c[0]+q*y+i*x,g=c[1]+r*y+j*x,h=c[2]+s*y+k*x,l=2}b.set([f+(a===s?.37:-.2),g+.05,h,l,i,j,k],c)}for(let a=0;a<b.length;a+=25)b.set([d(),d(),d(),d()],a),f(s,a+4),f(t,a+11),function(a){let c=.715>d(),f=.5>d()?1:-1,g=c?d():Math.floor(25*d())/24,h=2.27*u*(g-.5)+.25,i=Math.cos(h),j=Math.sin(h),k=c?1.74*f:3.46*(d()-.5),l=d()*u,m=Math.cos(l),n=Math.sin(l),o=m*i-n*j*.94,p=-(.39*n)*f,q=m*j+n*i*.94,r=c?.256+.115*e():.05+.05*e();b.set([i*k+r*o,10.7*(g-.5)+r*p,j*k+r*q,c?+(1===f):2,o,p,q],a)}(a+18);return b}let w=`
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
  float arc=.74+.096*sin(wave)-.14*smoothstep(.52,.8,u);
  arc-=.116*narrow*smoothstep(.38,.63,u);
  float belowCopy=smoothstep(-.065,.14,u)*(1.-smoothstep(.295,.47,u-.105*narrow));
  arc=mix(arc,.782+.055*sin(9.*u-.27+.25*sin(t)),belowCopy);
  float tall=1.-step(.70001,viewport.x/viewport.y);
  float line=mix(arc,.405+.094*tall+.021*sin(6.7*u-1.+.6*sin(t)),mobile);
  float angle=9.8*u-.88*sin(t*.82)+.91*v;
  float depth=v*sin(angle)+.32*cos(wave+t);
  float fog=smoothstep(.74,.98,w);
  float fold=.058*v*cos(angle)+.024*sin(15.*u+2.8*v+t*.84);
  float flutter=(z-.5)*(.005+.155*fog);
  float width=mix(1.-.53*belowCopy,.36,mobile);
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
    float quiet=mix(1.-smoothstep(.39,.53,u),smoothstep(.5,.59,uv.y),mobile);
    ribbon=(uv-.5)*viewport*vec2(1.,-1.)+cursor*(z-.5)*span*.058;
    depth=1.45*z;
    silk=mix(vec3(.51,.94,.92),vec3(.95,.99,1.),y);
    silkyAlpha=(.24+.58*gleam)*(1.-.72*quiet);
  }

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
  float orbit=1.570796*floor(z*4.)+phase*4.35+x*3.9+y*.21;
  vec2 vortex=vec2(cos(orbit),sin(orbit))*(.18+.33*x+.06*w)*span;
  vec2 anchor=viewport*mix(vec2(.24,-.03),vec2(0.,.216-.011*smoothstep(660.,890.,viewport.y)),mobile);
  vortex.y*=mix(.65,1.,arrive);
  position=mix(position,anchor+vortex,.95*loose*loose);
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
  float size=mix((1.35*pin+2.4*star+.56*edge+dust*(1.3+z*3.))*mix(1.,.84,mobile), (1.56*pin+1.83*star)*nearPlane,arrive);
  size*=clamp(span/580.,.55,1.5);
  focus=mix(.64*abs(depth),.2*abs(body.z)+.7*haze,arrive);
  focus=smoothstep(.31,1.,focus);
  size+=focus*2.8;
  position+=vec2(cos(randomPhase+t),sin(randomPhase+t))*span*.00085;
  ink=vec4(mix(silk,color,arrive),mix(silkyAlpha,alpha,arrive));
  ink=mix(ink,vec4(mix(tint,vec3(1.),z),.78),loose*.85);
  ink.a*=1.-.8*focus;
  // The left edge passes behind the care text during the first turn.
  if (phase>.26 && phase<.76) {
    vec2 uv=.5+position/viewport*vec2(1.,-1.);
    float behindText=(1.-mobile)*(1.-smoothstep(.37,.53,uv.x));
    ink.a*=1.-.87*behindText*smoothstep(.26,.36,phase)*(1.-smoothstep(.57,.76,phase));
  }
  gl_Position=vec4(position*2./viewport,0.,1.);
  gl_PointSize=clamp(size*dpi,1.,19.);
  if (bloom>.5) {
    gl_PointSize=clamp(size*dpi*(11.+3.*spec+2.*spiral),5.,66.);
    focus=1.;
    ink=vec4(tint*(.66+rim*.45),ink.a*(.061+.14*star+.019*spec+.018*spiral)*arrive);
  }
}
`,x=`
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
  if (cover>0.) {
    vec2 uv=(gl_FragCoord.xy-bounds.xy)*bounds.zw;
    alpha *= 1. - cover * texture2D(portrait,uv).a;
  }
  gl_FragColor=vec4(ink.rgb,alpha);
}
`,y={width:1921,height:819,path:`M962 819
    C956 759 962 729 988 679 C1022 615 1040 600 1089 598
    C1106 585 1132 569 1151 562 Q1148 557 1154 548
    Q1166 523 1173 494 Q1174 485 1197 493
    L1201 478 Q1202 470 1217 475 Q1225 444 1219 404
    Q1200 407 1195 384 C1181 365 1176 346 1165 324
    Q1160 315 1162 306 L1164 289 Q1165 280 1170 277
    L1164 255 L1164 245 C1154 201 1153 184 1170 151
    Q1201 105 1230 112 C1233 82 1261 66 1304 59
    Q1375 46 1422 70 L1454 87 Q1483 98 1489 129
    C1508 166 1511 214 1504 264 L1502 295
    Q1496 332 1497 388 C1497 434 1471 465 1449 500
    Q1444 510 1432 521 L1432 524 Q1460 545 1488 578
    Q1495 585 1486 617 Q1504 641 1516 651
    C1541 665 1615 689 1641 716 Q1684 722 1704 782
    Q1721 797 1730 819 Z`},z={width:1832,height:859,path:`M460 859
    C458 799 470 751 512 695 C547 650 571 637 631 634
    Q662 605 695 597 Q692 593 697 586 Q719 552 723 527
    Q724 517 750 527 L756 509 Q757 502 774 507
    Q784 472 776 427 Q756 431 747 406 Q747 401 741 394
    C727 375 723 356 713 339 Q709 329 711 318
    L713 296 Q714 289 720 285 L713 262 L711 241
    C701 209 699 181 718 155 Q726 133 743 121
    Q757 100 787 101 Q789 73 827 55 Q868 37 920 37
    Q965 34 1003 61 Q1032 68 1039 82 Q1071 92 1075 116
    C1103 166 1104 224 1095 274 Q1099 277 1093 291
    C1080 365 1088 400 1083 429 C1078 477 1035 524 1013 554
    L1013 560 Q1052 586 1077 616 Q1087 627 1073 667
    Q1104 708 1144 725 Q1191 738 1222 762 Q1318 768 1337 840
    Q1348 849 1351 859 Z`};function A(a){let{width:b,height:c,path:d}=a?z:y,e=document.createElement("canvas");e.width=b;let f=Math.round(b/2.35);e.height=f+48;let g=e.getContext("2d"),h=new Path2D(d);g.translate(0,a?0:-Math.round((c-f)/2)),g.lineJoin="round",g.lineWidth=10,g.stroke(h),g.fill(h),g.resetTransform(),g.drawImage(e,0,f-1,b,1,0,f,b,48),g.globalCompositeOperation="destination-out";let i=g.createLinearGradient(0,f,0,e.height-1);return i.addColorStop(0,"transparent"),i.addColorStop(1,"black"),g.fillStyle=i,g.fillRect(0,f,b,48),e}let B=[[1172,277],[1167,252],[1163,225],[1159,201],[1163,178],[1173,157],[1191,135],[1212,119],[1235,104],[1252,84]],C=[[721,285],[716,261],[711,235],[706,208],[711,180],[720,155],[739,131],[758,114],[786,103],[800,81]];function D({camera:a,paused:c}){let d=(0,r.useRef)(null),e=(0,r.useRef)(c);return(0,r.useEffect)(()=>{e.current=c,a.refresh?.()},[a,c]),(0,r.useEffect)(()=>{let b=d.current,c=function(a){let b=a.querySelector(".portrait-frame"),c=a.querySelector(".portrait-plate"),d=a.querySelector(".portrait-light"),e=a.querySelector(".portrait-motion"),f=a.querySelector(".portrait"),g=matchMedia("(width <= 760px)"),h=navigator.connection,i=g.matches,j={image:A(i),x:0,y:0,width:0,height:0,opacity:0},k=0,l=0,m=0,n=0,o=0,p=0,q=!1,r=!1,s=-1;function t(){let a=i?e.dataset.mobile:e.dataset.wide;(e.getAttribute("src")&&a!==e.getAttribute("src")&&(e.pause(),e.removeAttribute("src"),e.removeAttribute("data-playing"),e.load()),!r||!q||!a||h?.saveData||/^(slow-)?2g$/.test(h?.effectiveType??""))?e.pause():(e.muted=!0,e.getAttribute("src")||(e.src=a),e.play().catch(()=>e.removeAttribute("data-playing")))}function u(){q&&(e.dataset.playing="true")}function v(){r=!0,t()}return f.complete&&f.naturalWidth&&(r=!0),f.addEventListener("load",v),e.addEventListener("playing",u),{plate:c,measure:()=>(k=b.offsetLeft+c.offsetLeft,l=b.offsetTop+c.offsetTop,m=c.offsetWidth,n=c.offsetHeight+48*m/(g.matches?z.width:y.width),[o,p]=getComputedStyle(a).transformOrigin.split(" ").map(parseFloat),s=-1,i!==g.matches&&(j.image=A(i=g.matches),t()),j.image),play(a){q!==a&&(q=a,a||e.removeAttribute("data-playing"),t())},illuminate(a,b){let c=i?C:B,e=(c.length-1)*(.5+.308*a-.189*b);if(.001>Math.abs(e-s))return;s=e;let f=Math.floor(e),g=e-f,h=m/j.image.width,k=h*(c[f][0]+g*(c[f+1][0]-c[f][0])),l=h*(c[f][1]+g*(c[f+1][1]-c[f][1])-!i);d.style.transform=`translate3d(${k}px,${l}px,0) translate(-50%,-50%)`,d.style.opacity=String(.8+.15*a-.045*b)},matte(a){let b=1+.115*a;j.x=o+(k-o)*b,j.y=p+(l-p)*b,j.width=m*b,j.height=n*b;let c=Math.max(0,(a-.8)/.2);return j.opacity=1-c*c*(3-2*c),j},dispose(){f.removeEventListener("load",v),e.removeEventListener("playing",u),e.pause()}}}(b.closest(".stage").querySelector(".intro-art")),f=matchMedia("(prefers-reduced-motion: reduce)"),g=null,h=0,i=0,j=-1,k=0,l=0,m=0,n=0,o=0,p=1,q=1,r=!1,s=!1,t=!0;function D(){h||!r||document.hidden||(h=requestAnimationFrame(E))}function E(d){if(h=0,!r||document.hidden)return;if(t){if(p=b.clientWidth,q=b.clientHeight,!p||!q)return;let a=c.measure(),d=Math.min(2,devicePixelRatio,Math.sqrt(29e5/(p*q)));s||(g??=function(a){let b,c=a.getContext("webgl",{alpha:!0,antialias:!1,depth:!1,premultipliedAlpha:!0});if(!c)return function(a){let b=a.getContext("2d");if(!b)return null;let c=v(9800),d=0,e=0,f=0,g=-1,h=-1,i=0;function j(a,b,c){let d=Math.max(0,Math.min(1,(c-a)/(b-a)));return d*d*(3-2*d)}function k(a,b,g,h){if(0===b){let b=1.16*c[a]-.08+.026*Math.sin(i+c[a+2]*u),g=2*c[a+1]-1;if(c[a+3]<.026)return[d*b,e*(c[a+1]+.037*Math.cos(i+c[a+2]*u))];let k=(d/e<=.7?.499:.405)+.021*Math.sin(6.7*b-1+.6*Math.sin(i)),l=.36;if(!h){let a=11.1*b-.86+.29*Math.sin(.78*i),c=j(-.065,.14,b)*(1-j(.295,.47,b-.105*f));k=.74+.096*Math.sin(a)-.14*j(.52,.8,b)-.116*f*j(.38,.63,b),k+=c*(.782+.055*Math.sin(9*b-.27+.25*Math.sin(i))-k),l=1-.53*c}let m=.058*g*Math.cos(9.8*b-.88*Math.sin(.82*i)+.91*g),n=.024*Math.sin(15*b+2.8*g+.84*i),o=(c[a+2]-.5)*(.007+.12*c[a+3]**6);return[d*b,e*(k-(m+n+o)*l)]}let k=a+4+7*(b-1),l=1===b?.84:2===b?-.64:-.61,m=g*(.088+.005*c[k+2]),n=c[k]+.13*c[k+2],o=c[k+1];return[d*(h?.5:.74)+m*(n*Math.cos(l)-o*Math.sin(l)),e*(h?.287:.53)-m*(o*Math.cos(l)+n*Math.sin(l))]}return{resize(a,c,h){d=a,e=c,f=1-j(.95,1.55,a/c),g=-1,b.setTransform(h,0,0,h,0,0)},draw(a,f,l,m,n){let o=a<.9?Math.floor(24*f):0;if(Math.round(90*a)===g&&o===h)return;g=Math.round(90*a),h=o,i=.34*f,b.clearRect(0,0,d,e);let p=d<=760,q=Math.min(d*(p?.875:.456),e*(p?.287:.72)),r=Math.min(2,Math.floor(a)),s=Math.round(a);for(let d=0;d<c.length;d+=25){let e=r?.2:.045+.145*(1-c[d]),f=j(0,r?.6:.66,a-r-e),[g,h]=k(d,r,q,p),[i,l]=f?k(d,r+1,q,p):[g,h],m=s?c[d+7+7*(s-1)]:0,n=(.8+1.9*c[d+2])*Math.min(1.45,q/570);b.globalAlpha=(r?.88:.47+.41*f)*(.37+.63*c[d+3]),b.fillStyle=s?1===m?"#5ce5c4":2===m?"#eaf6ff":"#87cbff":c[d+1]>.46?"#ffffff":"#73dcd4",b.fillRect(g+f*(i-g),h+f*(l-h),n,n)}n.opacity>0&&(b.globalAlpha=n.opacity,b.globalCompositeOperation="destination-out",b.drawImage(n.image,n.x,n.y,n.width,n.height),b.globalCompositeOperation="source-over")},dispose(){}}}(a);let d=c.createProgram();for(let[a,b]of[[c.VERTEX_SHADER,w],[c.FRAGMENT_SHADER,x]]){let e=c.createShader(a);if(c.shaderSource(e,b),c.compileShader(e),!c.getShaderParameter(e,c.COMPILE_STATUS))throw Error(c.getShaderInfoLog(e)??"Particle shader compilation failed");c.attachShader(d,e),c.deleteShader(e)}if(c.linkProgram(d),!c.getProgramParameter(d,c.LINK_STATUS))throw Error(c.getProgramInfoLog(d)??"Particle shader link failed");c.useProgram(d);let e=c.createBuffer();c.bindBuffer(c.ARRAY_BUFFER,e),c.bufferData(c.ARRAY_BUFFER,v(3e4),c.STATIC_DRAW);let f=0;for(let a of["seed","a","an","b","bn","c","cn"]){let b=c.getAttribLocation(d,a),e=2===a.length?3:4;c.enableVertexAttribArray(b),c.vertexAttribPointer(b,e,c.FLOAT,!1,100,4*f),f+=e}let g=c.createTexture();c.bindTexture(c.TEXTURE_2D,g),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_S,c.CLAMP_TO_EDGE),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_T,c.CLAMP_TO_EDGE),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.uniform1i(c.getUniformLocation(d,"portrait"),0);let h=c.getUniformLocation(d,"bounds"),i=c.getUniformLocation(d,"cover"),j=1,k=c.getUniformLocation(d,"viewport"),l=c.getUniformLocation(d,"phase"),m=c.getUniformLocation(d,"cursor"),n=c.getUniformLocation(d,"time"),o=c.getUniformLocation(d,"mobile"),p=c.getUniformLocation(d,"dpi"),q=c.getUniformLocation(d,"bloom");c.enable(c.BLEND),c.blendFuncSeparate(c.SRC_ALPHA,c.ONE_MINUS_SRC_ALPHA,c.ONE,c.ONE_MINUS_SRC_ALPHA);let r=3e4;return{resize(d,e,f,g){j=f,b!==g&&(c.texImage2D(c.TEXTURE_2D,0,c.RGBA,c.RGBA,c.UNSIGNED_BYTE,g),b=g),c.viewport(0,0,a.width,a.height),c.uniform2f(k,d,e),c.uniform1f(o,+(d<=760)),c.uniform1f(p,f),r=d<=760?15800:3e4},draw(b,d,e,f,g){c.clear(c.COLOR_BUFFER_BIT),c.uniform1f(i,g.opacity),g.opacity>0&&c.uniform4f(h,g.x*j,a.height-g.y*j,1/(g.width*j),-1/(g.height*j)),c.uniform1f(l,b),c.uniform1f(n,d),c.uniform2f(m,e,-f),b>.2&&(c.uniform1f(q,1),c.drawArrays(c.POINTS,0,Math.floor(r/4))),c.uniform1f(q,0),c.drawArrays(c.POINTS,0,r)},dispose(){c.deleteTexture(g),c.deleteBuffer(e),c.deleteProgram(d)}}}(b),b.width=Math.round(p*d),b.height=Math.round(q*d),g?.resize(p,q,d,a)),t=!1,j=-1}a.advance?.(d)&&D();let y=!f.matches&&!e.current,z=f.matches?0:a.progress,A=f.matches?0:a.depart;if(c.play(y&&A<1),!y&&z===j)return;let B=A<1&&Math.abs(l-n)+Math.abs(m-o)>3e-4,C=(d-i)*.001;if(y){if((g||B)&&D(),C<(z!==j||B?.014:.032))return;let a=Math.min(.05,C);k+=a;let b=1-Math.exp(-6*a);l+=(n-l)*b,m+=(o-m)*b,A<1&&c.illuminate(l,m)}if(j=z,i=d,!g)return;let E=c.matte(A);f.matches?g.draw(0,0,0,0,E):g.draw(z,k,l,m,E),b.dataset.ready||(b.dataset.ready="true")}function F(){t=!0,D()}function G(a){!r||e.current||f.matches||"touch"===a.pointerType||(n=Math.min(1,Math.max(-1,2*a.clientX/p-1)),o=Math.min(1,Math.max(-1,2*a.clientY/q-1)),D())}function H(){n=o=0,D()}function I(){!r||document.hidden?(cancelAnimationFrame(h),h=0,c.play(!1)):D()}let J=new IntersectionObserver(([a])=>{r=a.isIntersecting,I()}),K=new ResizeObserver(F);function L(a){a.preventDefault(),s=!0,g=null,delete b.dataset.ready}function M(){s=!1,F()}return a.refresh=D,J.observe(b),K.observe(b),K.observe(c.plate),window.addEventListener("pointermove",G,{passive:!0}),document.documentElement.addEventListener("pointerleave",H),window.addEventListener("blur",H),document.addEventListener("visibilitychange",I),f.addEventListener("change",F),b.addEventListener("webglcontextlost",L),b.addEventListener("webglcontextrestored",M),()=>{delete a.refresh,cancelAnimationFrame(h),J.disconnect(),K.disconnect(),window.removeEventListener("pointermove",G),document.documentElement.removeEventListener("pointerleave",H),window.removeEventListener("blur",H),document.removeEventListener("visibilitychange",I),f.removeEventListener("change",F),b.removeEventListener("webglcontextlost",L),b.removeEventListener("webglcontextrestored",M),g?.dispose(),c.dispose()}},[a]),(0,b.jsx)("canvas",{className:"particle-field",ref:d,"aria-hidden":"true",style:{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}})}var E=a.i(47392);let F=[{name:"Women",intro:"From perimenopause to the years after menopause, always after a consultation and bloodwork.",links:E.f[1][2]},{name:"Men",intro:"A real conversation and bloodwork first, before any prescription.",links:E.f[2][2].map(([a,b])=>["TRT"===a?"Testosterone replacement therapy":a,b])},{name:"Longevity",intro:"For women and men who feel well and want to stay that way.",links:[["Longevity medicine","/longevity"],...E.f[3][2].slice(0,2)]}],G=a=>Math.max(0,Math.min(1,a)),H=a=>{let b=G(a);return b*b*(3-2*b)};function I({url:a,cover:c}){let d=(0,r.useRef)(null),e=(0,r.useRef)(null),[f,g]=(0,r.useState)(!1);return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)("button",{onClick:()=>{d.current?.showModal(),e.current?.play().catch(()=>{})},className:"film-button",children:[(0,b.jsxs)("span",{className:"film-preview",children:[c,(0,b.jsx)(l.f,{size:15,fill:"currentColor"})]}),"Watch film"]}),(0,b.jsxs)("dialog",{className:"film-modal","aria-label":"AsandraMD film",ref:d,onClick:a=>{a.target===d.current&&d.current.close()},onClose:()=>e.current?.pause(),children:[(0,b.jsxs)("div",{children:[(0,b.jsxs)("button",{title:f?"Click for sound":"Mute",onClick:()=>{e.current&&(e.current.muted=!f)},children:[f?(0,b.jsx)(p,{size:18}):(0,b.jsx)(n,{size:18})," ",f?"Sound off":"Sound on"]}),(0,b.jsx)("button",{"aria-label":"Close film",className:"circle",onClick:()=>d.current?.close(),children:(0,b.jsx)(q.X,{size:23})})]}),(0,b.jsx)("video",{ref:e,controls:!0,playsInline:!0,preload:"none",onVolumeChange:a=>g(a.currentTarget.muted),src:a})]})]})}let J=[["Estradiol","C₁₈H₂₄O₂"],["Testosterone","C₁₉H₂₈O₂"],["DNA","Double helix"]];a.s(["default",0,function({children:a,filmURL:d,filmCover:e}){let g=(0,r.useRef)(null),j=(0,r.useRef)(null),[m]=(0,r.useState)(()=>({progress:0,depart:0})),[n,o]=(0,r.useState)(!1),[p,q]=(0,r.useState)(0),[s,t]=(0,r.useState)(!1);function u(a){if(s)return void document.getElementById("care-"+(a||1))?.scrollIntoView();let b=g.current,c=b.offsetHeight-j.current.offsetHeight;window.scrollTo({top:b.getBoundingClientRect().top+window.scrollY+c*a/3,behavior:"smooth"})}return(0,r.useEffect)(()=>{let a=g.current,b=j.current,c=b.querySelector(".intro-art"),d=matchMedia("(prefers-reduced-motion: reduce), (max-height: 599px), (max-width: 350px) and (max-height: 700px)"),e=b.querySelector(".intro"),f=e.querySelector("h1"),h=e.querySelector("em"),i=e.querySelector("p"),k=e.querySelector(".intro-actions"),l=b.querySelector(".paths"),n=b.querySelectorAll(".panels article"),o=b.querySelectorAll(".specimen span"),p=b.querySelector(".progress-ring circle"),r=matchMedia("(width <= 760px)"),s=matchMedia("(max-width: 760px) and (max-aspect-ratio: 7/10)"),u=window.ViewTimeline,v=u&&new u({subject:a,inset:"0px"}),w=-1,x=0,y=0,z=0,A=0,B=!0,C=0,D=()=>{C=!A||d.matches?0:3*G(-a.getBoundingClientRect().top/A),m.refresh?.()};function E(){y=document.documentElement.clientHeight,A=(z=a.offsetHeight)-b.offsetHeight,t(d.matches),B=!0,m.refresh?.(),v||D()}m.advance=a=>{if(d.matches||!A)C=0;else if(v){let a=v.currentTime?.value;null!=a&&(C=3*G(((z+y)*a/100-y)/A))}let b=C-w,g=Math.min(50,a-x);x=a;let j=w>=0&&!d.matches&&1.25>Math.abs(b)&&Math.abs(b)>4e-4,t=j?w+b*(1-Math.exp(-g/74)):C,u=!d.matches&&(!!v||j);if(!B&&w===t)return u;B=!1,w=t;let D=H((t-.025)/.42);m.progress=t,m.depart!==D&&(m.depart=D,c.style.opacity=String(1-D),c.style.transform=D?"scale("+(1+.115*D)+")":""),q(t<.29?0:Math.max(1,Math.round(t)));let E=H((t-.015)/.42),F=(a,b)=>{a.style.translate=b?"0 "+b.toFixed(3)+"svh":""};F(e,s.matches?0:-(r.matches?2:3)*E),f.style.transform=`translateY(${-4*E}svh)`,F(h,1.5*E),i.style.transform=`translateY(${-E}svh)`,k.style.transform=s.matches?`translateY(${-2*E}svh)`:"",F(l,d.matches?0:(r.matches?2:8)*(1-H((t-.23)/.45))),p.style.strokeDashoffset=String(1-t/3);for(let a=0;a<n.length;a++){let b=t-a-1,c=d.matches?0:Math.sign(b)*H((Math.abs(b)-.23)/.5);F(n[a],-3*c),o[a].style.opacity=String(1-H((Math.abs(b)-.13)/.2)),o[a].style.transform="translateY("+-18*c+"px)"}return u},E();let F=new ResizeObserver(E);return F.observe(a),window.addEventListener("resize",E),v||window.addEventListener("scroll",D,{passive:!0}),d.addEventListener("change",E),()=>{delete m.advance,window.removeEventListener("resize",E),window.removeEventListener("scroll",D),d.removeEventListener("change",E),F.disconnect()}},[m]),(0,b.jsx)("section",{className:"experience",ref:g,"aria-label":"AsandraMD and care paths",children:(0,b.jsxs)("div",{className:"stage",ref:j,"data-scene":p,"data-paused":n||void 0,children:[a,(0,b.jsx)("div",{className:"model",children:(0,b.jsx)(D,{camera:m,paused:n})}),(0,b.jsxs)("div",{className:"intro",inert:p>0,children:[(0,b.jsxs)("h1",{children:["Live longer.",(0,b.jsx)("br",{}),(0,b.jsx)("em",{children:"Live better."})]}),(0,b.jsxs)("p",{children:["Physician-led hormone and longevity medicine,",(0,b.jsx)("br",{className:"wide-break"})," led by"," ",(0,b.jsx)(c.default,{prefetch:!1,href:"/dr-asandra",children:"Dr. Christopher Asandra."})]}),(0,b.jsxs)("div",{className:"intro-actions",children:[(0,b.jsx)(c.default,{prefetch:!1,href:"/dr-asandra",className:"pill",children:"Meet Dr. Asandra"}),(0,b.jsx)(I,{url:d,cover:e})]})]}),(0,b.jsxs)("div",{id:"paths",className:"paths",inert:!s&&0===p,children:[(0,b.jsxs)("div",{className:"path-heading",children:[(0,b.jsx)("span",{children:"Three paths"}),(0,b.jsx)("span",{children:"One focus: you."}),(0,b.jsx)("p",{children:"Choose where you are. Each path starts with a conversation and bloodwork."})]}),(0,b.jsx)("div",{className:"panels",children:F.map(({name:a,intro:d,links:e},f)=>(0,b.jsxs)("article",{id:"care-"+(f+1),inert:!s&&p!==f+1,children:[(0,b.jsx)("h2",{children:f<2?(0,b.jsxs)(b.Fragment,{children:["Hormone therapy",(0,b.jsx)("br",{}),(0,b.jsxs)("em",{children:["for ",a.toLowerCase(),"."]})]}):(0,b.jsxs)(b.Fragment,{children:["Longevity",(0,b.jsx)("br",{}),(0,b.jsx)("em",{children:"medicine."})]})}),(0,b.jsx)("p",{children:d}),(0,b.jsx)("ul",{children:e.map(([a,d])=>(0,b.jsx)("li",{children:(0,b.jsx)(c.default,{prefetch:!1,href:d,children:a})},a))}),(0,b.jsxs)(c.default,{prefetch:!1,className:"text-link",href:"/"+a.toLowerCase(),children:["Enter this chapter ",(0,b.jsx)(i.f,{})]})]},a))}),(0,b.jsx)("div",{className:"specimen",role:"img","aria-label":"Particle model of "+J[Math.max(0,p-1)][0],children:J.map(([a,c],d)=>(0,b.jsxs)("span",{"aria-hidden":"true",children:[a,(0,b.jsx)("i",{}),c]},a))})]}),(0,b.jsxs)("div",{className:"scene-controls",children:[(0,b.jsxs)("div",{className:"scene-steppers",children:[p>0&&(0,b.jsx)("button",{className:"circle","aria-label":"Previous scene",onClick:()=>u(p-1),children:(0,b.jsx)(h,{size:18})}),(0,b.jsxs)("button",{className:"scroll-cue","aria-label":"Next scene",onClick:()=>3===p?document.querySelector("#featured")?.scrollIntoView():u(p+1),children:[(0,b.jsxs)("span",{className:"circle",children:[(0,b.jsx)("svg",{"aria-hidden":"true",viewBox:"0 0 44 44",fill:"none",className:"progress-ring",children:(0,b.jsx)("circle",{cx:"22",cy:"22",r:"21",pathLength:"1"})}),(0,b.jsx)(f,{size:18})]}),(0,b.jsx)("span",{children:3===p?"Meet Dr. Asandra":"Scroll to explore"})]})]}),(0,b.jsx)("button",{className:"motion-toggle circle","aria-label":n?"Resume background motion":"Pause background motion",onClick:()=>o(!n),children:n?(0,b.jsx)(l.f,{size:15}):(0,b.jsx)(k,{size:15})}),(0,b.jsx)("nav",{className:"path-copy","aria-label":"Care paths",children:F.map(({name:a},c)=>(0,b.jsx)("button",{onClick:()=>u(c+1),"aria-pressed":p===c+1,children:2===c?a:"For "+a.toLowerCase()},a))})]})]})})}],8128)}]);