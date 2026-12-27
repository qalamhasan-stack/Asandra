(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[20068,a=>{var b=a.i(43476),c=a.i(71645),d=a.i(56420);let e={name:"chevron-down",size:24,node:[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]};e.node;let f=(0,d.f)(e);a.s(["default",0,function({items:a}){let[d,e]=(0,c.useState)(0),g=(0,c.useRef)(null);return((0,c.useEffect)(()=>{function b(){let a=document.getElementById(window.location.hash.slice(1));a instanceof HTMLDetailsElement&&(a.open=!0,requestAnimationFrame(()=>a.scrollIntoView({block:"start",behavior:"instant"})))}g.current&&(g.current.open=!matchMedia("(max-width: 760px)").matches),b(),window.addEventListener("hashchange",b);let c=a.map(({id:a})=>document.getElementById(a));function d(){let a=0;for(let b=1;b<c.length&&!((c[b]?.getBoundingClientRect().top??1/0)>150);b++)a=b;e(a)}return d(),window.addEventListener("scroll",d,{passive:!0}),()=>{window.removeEventListener("hashchange",b),window.removeEventListener("scroll",d)}},[a]),a.length<3)?null:(0,b.jsx)("nav",{"aria-label":"On this page",className:"contents",children:(0,b.jsxs)("details",{ref:g,open:!0,children:[(0,b.jsxs)("summary",{className:"label",children:["On this page",(0,b.jsx)(f,{size:16})]}),a.map(({id:a,text:c},e)=>(0,b.jsx)("a",{"aria-current":d===e?"location":void 0,href:"#"+a,children:c},a))]})})}],20068)},78793,a=>{var b=a.i(43476),c=a.i(56420);let d={name:"arrow-left",size:24,node:[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]};d.node;let e=(0,c.f)(d);var f=a.i(68877),g=a.i(71645),h=a.i(87445);let i=(0,g.createContext)(null),j=a=>Math.min(1,Math.max(0,a));function k(a){let b=j(a);return b*b*(3-2*b)}a.s(["ReviewReel",0,function({children:a,label:c,note:d}){let i=(0,g.useRef)(null),l=(0,g.useRef)(null),m=g.Children.count(a),[n,o]=(0,g.useState)(0);function p(a){let b=i.current,c=b.getBoundingClientRect().top+scrollY,d=b.offsetHeight-l.current.offsetHeight;window.scrollTo({top:c+(a+m)%m*d/(m-1),behavior:"smooth"})}return(0,g.useEffect)(()=>{let a=i.current,b=l.current,c=matchMedia("(prefers-reduced-motion: reduce), (max-height: 550px)"),d=0,e=-1;function f(){d=0;let f=a.offsetHeight-b.offsetHeight,g=c.matches?0:j(-a.getBoundingClientRect().top/Math.max(f,1))*(m-1);if(g===e)return;e=g;let h=Math.round(g);o(h),b.style.setProperty("--reel",g.toFixed(4)),b.querySelectorAll("figure").forEach((a,b)=>{let c=g-b,d=k((Math.abs(c)-.21)/.5);a.style.setProperty("--slide",(Math.sign(c)*d).toFixed(4)),a.style.setProperty("--opacity",b===h?"1":"0"),a.toggleAttribute("data-away",b!==h)})}function g(){d||(d=requestAnimationFrame(f))}return f(),window.addEventListener("scroll",g,{passive:!0}),window.addEventListener("resize",g),c.addEventListener("change",g),()=>{cancelAnimationFrame(d),window.removeEventListener("scroll",g),window.removeEventListener("resize",g),c.removeEventListener("change",g)}},[m]),(0,b.jsx)("section",{id:"words",className:"reviews",ref:i,children:(0,b.jsxs)("div",{className:"review-stage",ref:l,children:[(0,b.jsx)(h.default,{}),c,(0,b.jsx)("div",{className:"review-quotes",children:a}),(0,b.jsxs)("div",{className:"review-controls",children:[(0,b.jsx)("button",{className:"circle","aria-label":"Previous review",onClick:()=>p(n-1),children:(0,b.jsx)(e,{size:18})}),(0,b.jsxs)("span",{"aria-live":"polite",children:["0",n+1," ",(0,b.jsx)("i",{})," 0",m]}),(0,b.jsx)("button",{className:"circle","aria-label":"Next review",onClick:()=>p(n+1),children:(0,b.jsx)(f.f,{size:18})})]}),d]})})},"StepNumber",0,function(){let a=(0,g.useContext)(i);return(0,b.jsxs)("div",{className:"step-number","aria-hidden":"true",children:[(0,b.jsx)(h.default,{camera:a}),(0,b.jsx)("div",{className:"step-fallback",children:"1"})]})},"default",0,function({children:a}){let[c]=(0,g.useState)(()=>({progress:0,depart:1,numbers:!0}));return(0,g.useEffect)(()=>{let a=matchMedia("(prefers-reduced-motion: reduce)"),b=document.querySelector(".page-index"),d=b.querySelector("#featured"),e=b.querySelector("#how"),f=b.querySelector("#locations"),g=e.querySelector(".steps-stage"),i=e.querySelector(".steps-list"),l=[...i.children],m=[...f.querySelectorAll(".place")],n=f.querySelector(".places-art"),o=e.querySelector(".step-fallback"),p=0,q=0,r=-1,s=0;c.advance=(a,b)=>{let d=b?(0,h.followProgress)(c.progress,p,a-q):p;q=a,d!==c.progress&&(i.style.setProperty("--progress",String(d/(l.length-1))),c.progress=d);let e=Math.round(d);return e!==r&&(r=e,o.textContent=String(e+1),l.forEach((a,b)=>a.toggleAttribute("data-current",b===e))),Math.ceil(d)!==s&&(s=Math.ceil(d),l.forEach((a,b)=>a.toggleAttribute("data-past",b<s))),d!==p};let t=[...document.querySelectorAll("#doctor > div:first-child,#doctor .numbers > div,.page-index .feature-row,#journal > div:first-child > div:nth-child(2) a,#journal > div:first-child > div:first-child,#locations .places-intro,.closing,footer nav")],u=new Set,v=0;function w(){v=0;let d=window.innerHeight,f=[...u].map(a=>({node:a,box:a.getBoundingClientRect()})),h=e.getBoundingClientRect(),i=g.getBoundingClientRect(),o=m.map(a=>a.getBoundingClientRect()),q=a.matches;for(let{node:a,box:c}of(b.toggleAttribute("data-motion",!q),f)){let b=j((d-c.top)/(d+c.height)),e=k((.99*d-c.top)/Math.min(.34*d,.72*c.height+80));a.style.setProperty("--rise",q?"1":e.toFixed(4)),a.style.setProperty("--travel",q?".5":b.toFixed(4))}let r=.53*d,s=h.height-i.height,t=(s>0?j((i.top-h.top)/s):0)*(l.length-1);t!==p&&(p=t,c.refresh?.());let w=0;for(let a=1;a<m.length;a++){let b=k((r-o[a].top+.23*o[a].height)/(.5*o[a].height));b>=.5&&(w=a),n.style.setProperty("--place"+a,(q?0:b).toFixed(4))}m.forEach((a,b)=>a.toggleAttribute("data-current",w===b))}function x(){v||(v=requestAnimationFrame(w))}let y=new IntersectionObserver(a=>{for(let b of a)b.isIntersecting?u.add(b.target):u.delete(b.target);x()},{rootMargin:"50% 0px"});t.forEach(a=>y.observe(a));let z=new IntersectionObserver(([a])=>{d.toggleAttribute("data-visible",a.isIntersecting),a.isIntersecting&&d.setAttribute("data-seen","")});function A(a){let b=a.target;b instanceof HTMLAnchorElement&&b.matches(":focus-visible")&&b.scrollIntoView({block:"nearest",inline:"center",behavior:"instant"})}d.addEventListener("focusin",A),z.observe(d);let B=new ResizeObserver(x);return B.observe(b),B.observe(g),w(),window.addEventListener("scroll",x,{passive:!0}),window.addEventListener("resize",x),a.addEventListener("change",x),()=>{for(let b of(delete c.advance,y.disconnect(),z.disconnect(),d.removeEventListener("focusin",A),B.disconnect(),cancelAnimationFrame(v),window.removeEventListener("scroll",x),window.removeEventListener("resize",x),a.removeEventListener("change",x),t))b.style.removeProperty("--rise"),b.style.removeProperty("--travel")}},[c]),(0,b.jsx)(i.Provider,{value:c,children:a})}],78793)},91946,a=>{var b=a.i(43476),c=a.i(68877),d=a.i(56420);let e={name:"search",size:24,node:[["path",{d:"m21 21-4.34-4.34",key:"14j7rj"}],["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}]]};e.node;let f=(0,d.f)(e);var g=a.i(63676),h=a.i(22016),i=a.i(71645),j=a.i(17046);let k=["All","Women","Men","Longevity","Safety"],l=[["Is hormone therapy safe for me?","/journal-hrt-safety"],["My labs are normal. Why don’t I feel normal?","/longevity-diagnostics#faq-2"],["Am I too old to start?","/women-menopause#faq-2"]];function m(a){return a.toLowerCase().normalize("NFKD").replace(/['’]/g,"").replace(/\bwomens\b/g,"women").replace(/\bmens\b/g,"men").replace(/\bsafety\b/g,"safe").replace(/\bglp1\b/g,"glp 1").match(/[a-z0-9]+/g)??[]}let n=new Set("am an and are as at be but by can do does for from had has have how i if im in is it me my of on or should the to we what when where which who why will with would you your".split(" "));a.s(["default",0,function(){let[d,e]=(0,i.useState)(""),[o,p]=(0,i.useState)("All"),[q,r]=(0,i.useState)(5),[s,t]=(0,i.useState)(!1),[u,v]=(0,i.useState)(),[w,x]=(0,i.useState)(!1),y=(0,i.useRef)(null),z=(0,i.useRef)(null),A=s||"All"!==o||!!d.trim();(0,i.useEffect)(()=>{!A||u||w||a.A(91602).then(a=>v(a.default)).catch(()=>x(!0))},[A,u,w]);let B=(0,i.useMemo)(()=>u&&A?function(a,b,c){let d=m(b),e=d.join(" "),f=[...new Set(d.filter(a=>!n.has(a)))],g="All"===c?a:a.filter(a=>a.topics.includes(c));if(!b.trim())return g;if(!d.length)return[];let h=l.find(([a])=>e.length>=10&&m(a).join(" ").includes(e));return g.map(a=>{if(a.href===h?.[1])return{item:a,score:1200};let b=m(a.title),c=b.join(" "),d=m(a.context+" "+a.href.split("#")[0]),g=a.keywords.split(" "),i=c===e?1e3:60*!!c.includes(e);for(let c of f){let e=a=>a===c||c.length>2&&"men"!==c&&a.startsWith(c);if(b.includes(c))i+=20;else if(b.some(e))i+=12;else if(d.some(e))i+=5;else{if(!g.some(e))return{item:a,score:0};i+=1}}return{item:a,score:i}}).filter(a=>a.score>0).sort((a,b)=>b.score-a.score).map(a=>a.item)}(u,d,o):[],[u,A,d,o]);function C(){e(""),p("All"),t(!1),r(5),y.current?.focus()}return(0,b.jsxs)("section",{className:j.default.journal,"aria-labelledby":"journal-heading",children:[(0,b.jsx)("div",{className:j.default.intro,children:(0,b.jsx)("p",{children:"From the research and from Dr. Asandra. Every medical page is reviewed by him, with the date."})}),(0,b.jsxs)("div",{className:j.default.explore,children:[(0,b.jsxs)("form",{role:"search",onSubmit:a=>{a.preventDefault(),t(!d.trim()),r(5),requestAnimationFrame(()=>z.current?.focus())},children:[(0,b.jsxs)("div",{className:j.default.search,children:[(0,b.jsx)("label",{htmlFor:"jq",className:"sr",children:"Ask a question"}),(0,b.jsx)(f,{size:22,"aria-hidden":!0}),(0,b.jsx)("input",{type:"search",id:"jq",ref:y,value:d,placeholder:"Ask a question",autoComplete:"off",maxLength:160,onChange:a=>{e(a.target.value),t(!1),r(5)},onKeyDown:a=>{"Escape"===a.key&&(a.preventDefault(),C())}}),d&&(0,b.jsx)("button",{"data-icon-button":"",type:"button","aria-label":"Clear question",onClick:()=>{e(""),r(5),y.current?.focus()},children:(0,b.jsx)(g.X,{size:18})})]}),(0,b.jsxs)("div",{className:j.default.topics,role:"group","aria-label":"Topics",children:[(0,b.jsxs)("button",{className:"pill",type:"submit",children:["Search ",(0,b.jsx)(c.f,{"aria-hidden":!0})]}),k.map(a=>(0,b.jsx)("button",{type:"button","aria-pressed":o===a,onClick:()=>{p(a),t("All"===a&&!d.trim()),r(5)},children:a},a))]})]}),(0,b.jsxs)("div",{className:j.default.often,children:[(0,b.jsx)("span",{children:"Often asked"}),l.map(([a,c])=>(0,b.jsx)(h.default,{prefetch:!1,href:c,children:a},c))]})]}),(0,b.jsxs)("div",{className:j.default.results,hidden:!A,ref:z,tabIndex:-1,"aria-label":"Search results",role:"region",children:[(0,b.jsxs)("div",{className:j.default.status,children:[(0,b.jsx)("span",{role:"status",children:w?"Search unavailable":u?B.length?`${B.length} ${1===B.length?"result":"results"}`:"No matches":"Searching…"}),(0,b.jsxs)("button",{type:"button",onClick:C,children:["Clear all ",(0,b.jsx)(g.X,{size:15,"aria-hidden":!0})]})]}),w&&(0,b.jsx)("button",{type:"button",className:"text-link",onClick:()=>x(!1),children:"Try again"}),u&&!B.length&&(0,b.jsx)("p",{children:"No answer for that yet. Try a symptom, a treatment or a question."}),(0,b.jsx)("ul",{children:B.slice(0,q).map(({title:a,href:c,context:d})=>(0,b.jsx)("li",{children:(0,b.jsxs)(h.default,{href:c,prefetch:!1,children:[(0,b.jsx)("span",{children:d}),(0,b.jsx)("span",{children:a})]})},c))}),B.length>q&&(0,b.jsxs)("button",{type:"button",className:"text-link",onClick:()=>{r(q+5),requestAnimationFrame(()=>z.current?.querySelectorAll("li a")[q]?.focus())},children:["Show more ",(0,b.jsx)(c.f,{size:18,"aria-hidden":!0})]})]})]})}],91946)},87445,38789,a=>{var b=a.i(43476),c=a.i(71645);a.s(["A",0,function(a,b){let c=document.createElement("canvas"),d=c.width=705,e=c.height=300,f=c.getContext("2d");if(!f)return;f.drawImage(a,0,0,d,e);let g=f.getImageData(0,0,d,e).data,h=new Float32Array(d*e);for(let a=0;a<h.length;a++)h[a]=(.24*g[4*a]+.68*g[4*a+1]+.08*g[4*a+2])/255;let i=new Float32Array(h.length),j=b?.5:.73,k=b?.38:.27,l=0;for(let a=1;a<e-1;a++){let b=Math.min(1,a/40,(e-a)/50);for(let c=0;c<d;c++){let e=a*d+c;if(Math.abs(c/d-j)<k&&c<d-1){let a=Math.abs(h[e+1]-h[e-1])+Math.abs(h[e+d]-h[e-d]);l+=b*(1-((c/d-j)/k)**2)*(12*a+h[e]**2*.3+.015)}i[e]=l}}let m=new Float32Array(12e4),n=37,o=()=>(n=Math.imul(n,1664525)+0x3c6ef35f>>>0)/0x100000000;for(let a=0;a<m.length;a+=4){let b=o()*l,c=d,f=i.length-d-1;for(;c<f;){let a=c+f>>>1;i[a]<b?c=a+1:f=a}m[a]=(c%d+o())/d-.5,m[a+1]=.5-(Math.floor(c/d)+o())/e,m[a+2]=h[c],m[a+3]=(g[4*c]-g[4*c+2])/100}return m},"t",0,3e4],38789);let d=["M-144 -264 L25 -378 Q66 -406 66 -355 V390","M-231 -179 C-213 -468 225 -460 225 -191 C225 -70 133 5 44 89 L-207 337 Q-262 390 -184 390 H244","M-221 -196 C-196 -456 211 -453 211 -195 Q211 -30 -38 -26 C-80 -26 -80 -5 -38 -5 Q240 -5 240 184 C240 461 -217 456 -243 205","M125 390 V-342 Q125 -435 70 -359 L-232 84 Q-280 151 -204 151 H268","M207 -390 H-131 Q-171 -390 -175 -350 L-204 -66 Q-209 -19 -165 -49 C-33 -139 233 -74 233 142 C233 442 -131 464 -239 235","M201 -246 C119 -477 -234 -464 -234 -7 V128 C-234 477 238 477 238 128 C238 -195 -234 -195 -234 128"],e=4+4*d.length;function f(a){let b=d.map(a=>{let b=document.createElementNS("http://www.w3.org/2000/svg","path");b.setAttribute("d",a);let c=b.getTotalLength(),d=Array.from({length:512},(a,d)=>b.getPointAtLength(d/511*c)),e=0,f=0,g=d.map((a,b)=>{let g=d[Math.max(0,b-1)],h=d[Math.min(511,b+1)],i=Math.atan2(h.y-g.y,h.x-g.x),j=Math.atan2(Math.sin(i-f),Math.cos(i-f));return b&&(e+=Math.max(c/511,45*Math.abs(j))),f+=j,{x:a.x,y:-a.y,angle:f,distance:e}}),h=1;return Array.from({length:2048},(a,b)=>{let c=b/2047*e;for(;g[h].distance<c;)h++;let d=g[h-1],f=g[h],i=(c-d.distance)/(f.distance-d.distance),j=d.angle+(f.angle-d.angle)*i;return[(d.x+(f.x-d.x)*i)/1e3,(d.y+(f.y-d.y)*i)/1e3,Math.sin(j),Math.cos(j)]})}),c=990,f=()=>(c=Math.imul(1664525,c)+0x3c6ef35f>>>0)/0x100000000,g=new Float32Array(a*e);for(let a=0;a<g.length;a+=e){let c=f();g.set([c,f(),f(),f()],a);let d=Math.round(2047*Math.min(1,Math.max(0,(c-.04)/.92)));for(let c=0;c<b.length;c++)g.set(b[c][d],a+4+4*c)}return g}let g={atoms:[[5.061,1.15,.267],[-5.857,.148,.439],[2.664,.584,.148],[1.984,-.695,-.379],[.515,-.78,.035],[-.246,.436,-.575],[4.095,.335,-.367],[1.955,1.793,-.475],[2.944,-1.806,.038],[.44,1.776,-.195],[4.337,-1.161,-.088],[-.154,-2.073,-.435],[2.665,.731,1.691],[-1.74,.364,-.267],[-1.569,-2.159,.131],[-2.353,-.874,.022],[-2.555,1.506,-.351],[-3.737,-.93,.269],[-3.929,1.436,-.112],[-4.52,.219,.203]],bonds:[[0,6],[1,19],[2,3],[2,6],[2,7],[2,12],[3,4],[3,8],[4,5],[4,11],[5,9],[5,13],[6,10],[7,9],[8,10],[11,14],[13,15],[13,16],[14,15],[15,17],[16,18],[17,19],[18,19]]},h={atoms:[[-5.169,1.064,.361],[5.593,-.143,.967],[-1.999,-.736,.356],[-2.781,.55,.027],[-.621,-.777,-.313],[.214,.446,.182],[1.674,.472,-.417],[-1.99,1.742,.581],[-.56,1.783,.014],[-4.093,.244,.774],[-3.002,-1.848,.063],[.117,-2.083,.007],[-4.359,-1.243,.468],[2.327,-.904,-.237],[1.499,-2.105,-.632],[-3.059,.769,-1.482],[2.494,1.554,.343],[1.673,.812,-1.925],[3.996,1.437,.137],[3.576,-1.089,.221],[4.47,.057,.507]],bonds:[[0,9],[1,20],[2,3],[2,4],[2,10],[3,7],[3,9],[3,15],[4,5],[4,11],[5,6],[5,8],[6,13],[6,16],[6,17],[7,8],[9,12],[10,12],[11,14],[13,14],[13,19],[16,18],[18,20],[19,20]]},i=2*Math.PI;function j(a,b){let c=b?4:25,d=new Float32Array(a*c),e=990,f=()=>(e=Math.imul(1664525,e)+0x3c6ef35f>>>0)/0x100000000,j=()=>f()+f()+f()-1.5;function k(a,b){let c,e,h,k,l,m,n,{atoms:o,bonds:p}=a,q=i*f();if(.75>f()){let a=Math.floor(f()*o.length),b=o[a],d=((n=+(a<2))?.565:.464)+.019*j(),g=Math.sqrt(1-(m=2*f()-1)*m);k=Math.cos(q)*g,l=Math.sin(q)*g,c=b[0]+d*k,e=b[1]+d*l,h=b[2]+d*m}else{let[a,b]=p[Math.floor(f()*p.length)],d=o[a],g=o[b],i=g[0]-d[0],r=g[1]-d[1],s=g[2]-d[2],t=Math.hypot(i,r,s),u=Math.hypot(i,r),v=Math.cos(q)/u,w=Math.sin(q)/t;k=-v*r-w*i*s/u,l=v*i-w*r*s/u,m=w*u;let x=.066+.025*j(),y=.27+.46*f();c=d[0]+i*y+k*x,e=d[1]+r*y+l*x,h=d[2]+s*y+m*x,n=2}d.set([c+(a===g?.37:-.2),e+.05,h,n,k,l,m],b)}for(let a=0;a<d.length;a+=c)d.set([f(),f(),f(),f()],a),b||(k(g,a+4),k(h,a+11),function(a){let b=.715>f(),c=.5>f()?1:-1,e=b?f():Math.floor(25*f())/24,g=2.27*i*(e-.5)+.25,h=Math.cos(g),k=Math.sin(g),l=b?1.74*c:3.46*(f()-.5),m=f()*i,n=Math.cos(m),o=Math.sin(m),p=n*h-o*k*.94,q=-(.39*o)*c,r=n*k+o*h*.94,s=b?.256+.115*j():.05+.05*j();d.set([h*l+s*p,10.7*(e-.5)+s*q,k*l+s*r,b?+(1===c):2,p,q,r],a)}(a+18));return d}let k=`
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
`,l=`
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
`,m={width:1922,height:818,path:`M905 818
    Q914 720 967 670 Q985 648 1026 635
    C1074 602 1116 578 1178 548 L1234 474
    Q1245 462 1259 459 L1253 392 Q1237 399 1227 379
    Q1196 313 1200 284 Q1203 254 1213 253
    Q1191 140 1255 103 Q1267 94 1288 92
    Q1310 28 1424 27 Q1515 28 1551 111
    Q1589 171 1556 281 L1552 333 L1544 395
    Q1542 457 1502 502 L1495 522 L1515 551
    Q1540 576 1557 618 L1696 697 Q1746 708 1794 818 Z`},n={width:1921,height:817,path:`M425 817
    Q459 724 487 719 L595 675 L683 641 L754 600
    Q794 561 815 526 L828 517 L815 423
    Q788 445 756 326 Q751 274 771 282
    Q742 141 812 111 L842 105
    C846 50 906 27 977 35 Q1122 38 1154 184
    Q1162 232 1140 290 Q1153 301 1128 390
    L1116 423 Q1111 478 1081 515 L1081 530
    C1100 545 1122 586 1158 614 L1405 724
    Q1440 726 1470 817 Z`};function o(a){let{width:b,height:c,path:d}=a?n:m,e=document.createElement("canvas");e.width=b;let f=Math.round(b/2.35);e.height=f+48;let g=e.getContext("2d"),h=new Path2D(d);g.translate(0,a?0:-Math.round((c-f)/2)),g.lineJoin="round",g.lineWidth=10,g.stroke(h),g.fill(h),g.resetTransform(),g.drawImage(e,0,f-1,b,1,0,f,b,48),g.globalCompositeOperation="destination-out";let i=g.createLinearGradient(0,f,0,e.height-1);return i.addColorStop(0,"transparent"),i.addColorStop(1,"black"),g.fillStyle=i,g.fillRect(0,f,b,48),e}let p=[[1214,252],[1209,219],[1208,185],[1215,157],[1230,131],[1249,110],[1274,96],[1292,89],[1309,67],[1338,47]],q=[[771,282],[765,248],[760,211],[763,181],[774,151],[794,125],[821,111],[844,103],[862,75],[889,53]],r=(0,c.createContext)(null);function s(){return(0,c.useContext)(r)}a.s(["BackgroundMotion",0,function({children:a}){let d=(0,c.useState)(!1);return(0,b.jsx)(r.Provider,{value:d,children:a})},"default",0,function({camera:a}){let[g]=s(),h=(0,c.useRef)(null),m=(0,c.useRef)(g),n=(0,c.useRef)(null);return(0,c.useEffect)(()=>{m.current=g,n.current?.()},[g]),(0,c.useEffect)(()=>{var b;let c,g,r,s,t,u,v,w=h.current,x=a&&!a.numbers?(c=(b=w.closest(".stage").querySelector(".intro-art")).querySelector(".portrait-frame"),g=b.querySelector(".portrait-plate"),r=b.querySelector(".portrait-light"),u={image:o(t=(s=matchMedia("(width <= 760px)")).matches),x:0,y:0,width:0,height:0,opacity:0},v=-1,{plate:g,measure:()=>(t!==s.matches&&(u.image=o(t=s.matches)),u.x=c.offsetLeft+g.offsetLeft,u.y=c.offsetTop+g.offsetTop,u.width=g.offsetWidth,u.height=g.offsetHeight+48*u.width/u.image.width,v=-1,u.image),illuminate(a,b){let c=t?q:p,d=(c.length-1)*(.5+.308*a-.189*b);if(.001>Math.abs(d-v))return;v=d;let e=Math.floor(d),f=d-e,g=u.width/u.image.width,h=g*(c[e][0]+f*(c[e+1][0]-c[e][0])),i=g*(c[e][1]+f*(c[e+1][1]-c[e][1]));r.style.transform=`translate3d(${h}px,${i}px,0) translate(-50%,-50%)`,r.style.opacity=String(.8+.15*a-.045*b)},matte(a){let b=Math.max(0,(a-.8)/.2);return u.opacity=1-b*b*(3-2*b),u}}):null,y=matchMedia("(prefers-reduced-motion: reduce)"),z=null,A=0,B=0,C=-1,D=-1,E=0,F=0,G=0,H=0,I=0,J=1,K=1,L=!1,M=!1,N=!0;function O(){A||!L||document.hidden||(A=requestAnimationFrame(P))}function P(b){if(A=0,!L||document.hidden)return;if(N){if(J=w.clientWidth,K=w.clientHeight,!J||!K)return;let b=x?.measure(),c=Math.min(2,devicePixelRatio,Math.sqrt(29e5/(J*K)));M||(z??=function(a,b){let c,g,h="wave"===b,m="numbers"===b,n=a.getContext("webgl",{alpha:!0,antialias:!1,depth:!1,premultipliedAlpha:!0});if(!n)return m?function(a){let b=a.getContext("2d");if(!b)return null;let c=f(5600),g=0,h=0;return{resize(a,c,d){g=a,h=c,b.setTransform(d,0,0,d,0,0)},draw(a,f,i,j){b.clearRect(0,0,g,h);let k=Math.min(g*(g<300?1.29:.98),.82*h),l=Math.min(1,.85*g/k),m=Math.min(d.length-2,Math.floor(a)),n=.34*f,o=.18*Math.cos(.63*n)+.16*i,p=.125*Math.sin(.85*n)-.135*j,q=Math.max(1,k/280);for(let d=0;d<c.length;d+=e){let e=c[d],f=c[d+1],i=c[d+2],j=c[d+3],r=Math.min(1,Math.max(0,(a-m-.25-(i-.5)*.095-(e-.5)*.112)*2)),s=r*r*(3-2*r),t=Math.sin(Math.PI*s)**2*.95,u=6.283*f+n+3*e,v=Math.max(0,(e-.96)/.04)-Math.max(0,(.04-e)/.04),w=(.069+(j-.5)*.012)*Math.sqrt(Math.max(0,1-v*v)),x=Math.cos(u)*w,y=Math.sin(u)*w,z=d+4+4*m,A=a=>c[z+a]+(c[z+a+4]-c[z+a])*s,B=1.5708*Math.floor(4*i)+4.35*a+3.9*e+.21*f,C=(.18+.33*e+.06*j)*t,D=(A(0)+A(2)*x+A(3)*v*.069+o*y)*(1-t)+l*C*Math.cos(B),E=(A(1)+A(3)*x-A(2)*v*.069+p*y)*(1-t)+C*Math.sin(B);b.fillStyle=f>.74?"#058f94":j>.42?"#155679":"#0a2540",b.globalAlpha=.42+.5*j,b.fillRect(g/2+k*D,h/2-k*E,q,q)}},dispose(){}}}(a):function(a,b){let c=a.getContext("2d");if(!c)return null;let d=j(9800,b),e=b?4:25,f=0,g=0,h=0,k=-1,l=-1,m=0;function n(a,b,c){let d=Math.max(0,Math.min(1,(c-a)/(b-a)));return d*d*(3-2*d)}function o(a,c,e,j){if(0===c){let c=1.16*d[a]-.08+.026*Math.sin(m+d[a+2]*i),e=2*d[a+1]-1;if(d[a+3]<.026)return[f*c,g*(d[a+1]+.037*Math.cos(m+d[a+2]*i))];let k=(f/g<=.7?.499:.405)+.021*Math.sin(6.7*c-1+.6*Math.sin(m)),l=.36;if(b){let a=11.1*c-.86+.29*Math.sin(.78*m);k=.903-(j?.1:.29)*(2*c-1)**2+.05*Math.sin(a),l=j?.55:.98}else if(!j){let a=11.1*c-.86+.29*Math.sin(.78*m),b=n(-.065,.14,c)*(1-n(.295,.47,c-.105*h));k=.74+.096*Math.sin(a)-.14*n(.52,.8,c)-.116*h*n(.38,.63,c),k+=b*(.782+.055*Math.sin(9*c-.27+.25*Math.sin(m))-k),l=1-.53*b}let o=.058*e*Math.cos(9.8*c-.88*Math.sin(.82*m)+.91*e),p=.024*Math.sin(15*c+2.8*e+.84*m),q=(d[a+2]-.5)*(.007+.12*d[a+3]**6);return[f*c,g*(k-(o+p+q)*l)]}let k=a+4+7*(c-1),l=1===c?.84:2===c?-.64:-.61,o=e*(.088+.005*d[k+2]),p=d[k]+.13*d[k+2],q=d[k+1];return[f*(j?.5:.74)+o*(p*Math.cos(l)-q*Math.sin(l)),g*(j?.287:.53)-o*(q*Math.cos(l)+p*Math.sin(l))]}return{resize(a,b,d){f=a,g=b,h=1-n(.95,1.55,a/b),k=-1,c.setTransform(d,0,0,d,0,0)},draw(a,b,h,i,j,p){let q=a<.9?Math.floor(24*b):0;if(!p?.progress&&Math.round(90*a)===k&&q===l)return;k=Math.round(90*a),l=q,m=.34*b,c.clearRect(0,0,f,g);let r=f<=760,s=Math.min(f*(r?.875:.456),g*(r?.287:.72)),t=Math.min(2,Math.floor(a)),u=Math.round(a),v=p?.points?n(.025,.8,p.progress):0;for(let b=0;b<d.length;b+=e){let h=t?.2:.045+.145*(1-d[b]),i=n(0,t?.6:.66,a-t-h),[j,k]=o(b,t,s,r),[l,m]=i?o(b,t+1,s,r):[j,k],q=u?d[b+7+7*(u-1)]:0,w=(.8+1.9*d[b+2])*Math.min(1.45,s/570);c.globalAlpha=(t?.88:.47+.41*i)*(.37+.63*d[b+3]),c.fillStyle=u?1===q?"#5ce5c4":2===q?"#eaf6ff":"#87cbff":d[b+1]>.46?"#ffffff":"#73dcd4";let x=j+i*(l-j),y=k+i*(m-k);if(p?.points&&v>0){let a=b/e*4;x+=v*((.5+p.points[a])*f-x),y+=v*((r?.255:.5)*g-p.points[a+1]*f/2.35-y),c.globalAlpha*=1-n(.66,.99,p.progress),v>.55&&(c.fillStyle=p.points[a+3]>0?"#f8ddb8":"#bfdded")}c.fillRect(x,y,w,w)}j&&j.opacity>0&&(c.globalAlpha=j.opacity,c.globalCompositeOperation="destination-out",c.drawImage(j.image,j.x,j.y,j.width,j.height),c.globalCompositeOperation="source-over")},dispose(){}}}(a,h);let o=m?"#define NUMERALS\n":h?"#define WAVE_ONLY\n":"",p=n.createProgram();for(let[a,b]of[[n.VERTEX_SHADER,k],[n.FRAGMENT_SHADER,l]]){let c=n.createShader(a);if(n.shaderSource(c,o+b),n.compileShader(c),!n.getShaderParameter(c,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(c)??"Particle shader compilation failed");n.attachShader(p,c),n.deleteShader(c)}if(n.linkProgram(p),!n.getProgramParameter(p,n.LINK_STATUS))throw Error(n.getProgramInfoLog(p)??"Particle shader link failed");n.useProgram(p);let q=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,q);let r=m?f(3e4):j(3e4,h);n.bufferData(n.ARRAY_BUFFER,r,n.STATIC_DRAW);let s=0;for(let a of m?["seed","a","b","c","d","e","f"]:h?["seed"]:["seed","a","an","b","bn","c","cn"]){let b=n.getAttribLocation(p,a),c=2===a.length?3:4;n.enableVertexAttribArray(b),n.vertexAttribPointer(b,c,n.FLOAT,!1,r.length/3e4*4,4*s),s+=c}let t=n.getUniformLocation(p,"exposure"),u="opening"===b?n.createBuffer():null;if(u){let a=n.getAttribLocation(p,"printPoint");n.bindBuffer(n.ARRAY_BUFFER,u),n.bufferData(n.ARRAY_BUFFER,48e4,n.DYNAMIC_DRAW),n.enableVertexAttribArray(a),n.vertexAttribPointer(a,4,n.FLOAT,!1,16,0)}let v="opening"===b?n.createTexture():null;v&&(n.bindTexture(n.TEXTURE_2D,v),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.uniform1i(n.getUniformLocation(p,"portrait"),0));let w=n.getUniformLocation(p,"bounds"),x=n.getUniformLocation(p,"cover"),y=1,z=n.getUniformLocation(p,"viewport"),A=n.getUniformLocation(p,"phase"),B=n.getUniformLocation(p,"cursor"),C=n.getUniformLocation(p,"time"),D=n.getUniformLocation(p,"mobile"),E=n.getUniformLocation(p,"dpi"),F=n.getUniformLocation(p,"bloom");n.enable(n.BLEND),n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);let G=3e4;return{resize(b,c,d,e){y=d,e&&g!==e&&(n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e),g=e),n.viewport(0,0,a.width,a.height),n.uniform2f(z,b,c),n.uniform1f(D,+(b<=760)),n.uniform1f(E,d),G=b<=(m?430:760)?15800:3e4},draw(b,d,e,f,g,h){n.clear(n.COLOR_BUFFER_BIT),u&&(h?.points&&h.points!==c&&(n.bindBuffer(n.ARRAY_BUFFER,u),n.bufferSubData(n.ARRAY_BUFFER,0,h.points),c=h.points),n.uniform1f(t,h?.points?h.progress:0)),g&&n.uniform1f(x,g.opacity),g&&g.opacity>0&&n.uniform4f(w,g.x*y,a.height-g.y*y,1/(g.width*y),-1/(g.height*y)),n.uniform1f(A,b),n.uniform1f(C,d),n.uniform2f(B,e,-f),(m||b>.2)&&(n.uniform1f(F,1),n.drawArrays(n.POINTS,0,Math.floor(G/4))),n.uniform1f(F,0),n.drawArrays(n.POINTS,0,G)},dispose(){n.deleteBuffer(u),n.deleteTexture(v),n.deleteBuffer(q),n.deleteProgram(p)}}}(w,a?.numbers?"numbers":a?"opening":"wave"),w.width=Math.round(J*c),w.height=Math.round(K*c),z?.resize(J,K,c,b)),N=!1,C=-1}let c=!y.matches&&!m.current;a?.advance?.(b,c)&&O();let g=y.matches?0:a?.progress??0,h=y.matches?0:a?.depart??0,n=a?.exposure?.progress??0;if(n>=.99){D=n;return}if(!c&&g===C&&n===D)return;let o=h<1&&Math.abs(F-H)+Math.abs(G-I)>3e-4,p=(b-B)*.001;if(c){if((z||o)&&O(),p<(g!==C||n!==D||o?.014:.032))return;let a=Math.min(.05,p);E+=a;let b=1-Math.exp(-6*a);F+=(H-F)*b,G+=(I-G)*b,h<1&&x?.illuminate(F,G)}if(C=g,D=n,B=b,!z)return;let q=x?.matte(h);y.matches?z.draw(0,0,0,0,q):z.draw(g,E,F,G,q,a?.exposure),w.dataset.ready||(w.dataset.ready="true")}function Q(){N=!0,O()}function R(a){!L||m.current||y.matches||"touch"===a.pointerType||(H=Math.min(1,Math.max(-1,2*a.clientX/window.innerWidth-1)),I=Math.min(1,Math.max(-1,2*a.clientY/window.innerHeight-1)),O())}function S(){H=I=0,O()}function T(){!L||document.hidden?(cancelAnimationFrame(A),A=0):O()}let U=new IntersectionObserver(([a])=>{L=a.isIntersecting,T()}),V=new ResizeObserver(Q);function W(a){a.preventDefault(),M=!0,z=null,delete w.dataset.ready}function X(){M=!1,Q()}return n.current=O,a&&(a.refresh=O),U.observe(w),V.observe(w),x&&V.observe(x.plate),window.addEventListener("pointermove",R,{passive:!0}),document.documentElement.addEventListener("pointerleave",S),window.addEventListener("blur",S),document.addEventListener("visibilitychange",T),y.addEventListener("change",Q),w.addEventListener("webglcontextlost",W),w.addEventListener("webglcontextrestored",X),()=>{n.current=null,a&&delete a.refresh,cancelAnimationFrame(A),U.disconnect(),V.disconnect(),window.removeEventListener("pointermove",R),document.documentElement.removeEventListener("pointerleave",S),window.removeEventListener("blur",S),document.removeEventListener("visibilitychange",T),y.removeEventListener("change",Q),w.removeEventListener("webglcontextlost",W),w.removeEventListener("webglcontextrestored",X),z?.dispose()}},[a]),(0,b.jsx)("canvas",{className:"particle-field",ref:h,"aria-hidden":"true",style:{position:"absolute",inset:a?.numbers?"-13% 0":0,width:"100%",height:a?.numbers?"126%":"100%",pointerEvents:"none"}})},"followProgress",0,function(a,b,c){let d=b-a;return a<0||Math.abs(d)>=1.25||4e-4>=Math.abs(d)?b:a+d*(1-Math.exp(-Math.min(50,c)/74))},"useBackgroundMotion",0,s],87445)},4674,a=>{var b=a.i(43476),c=a.i(71645),d=a.i(21357),e=a.i(63676);a.s(["default",0,function({src:a,label:f,story:g,children:h}){let i=(0,c.useRef)(null),j=(0,c.useRef)(null),[k,l]=(0,c.useState)(!1),m=(0,b.jsx)("video",{ref:i,src:a,"aria-label":f,controls:!0,playsInline:!0,preload:"none"});return(0,b.jsxs)("div",{className:"recording-player",children:[!k&&(0,b.jsxs)("a",{className:"recording-cover image-crop",href:a,"aria-label":"Play "+f,"aria-haspopup":g?"dialog":void 0,onClick:a=>{if(!a.metaKey&&!a.ctrlKey&&!a.shiftKey&&!a.altKey){let b;a.preventDefault(),b=i.current,g?j.current?.showModal():l(!0),b.play().catch(()=>{}),requestAnimationFrame(()=>b.focus({preventScroll:!0}))}},children:[h,(0,b.jsx)("span",{className:"play-mark",children:(0,b.jsx)(d.f,{fill:"currentColor","aria-hidden":!0,size:17})})]}),g?(0,b.jsxs)("dialog",{ref:j,className:"story-player","aria-label":f,onClick:a=>{a.target===j.current&&j.current.close()},onClose:()=>i.current?.pause(),children:[(0,b.jsx)("button",{type:"button","aria-label":"Close video",className:"circle",onClick:()=>j.current?.close(),children:(0,b.jsx)(e.X,{size:22})}),m]}):(0,b.jsx)("div",{hidden:!k,children:m})]})}])},21357,a=>{var b=a.i(56420);let c={name:"play",size:24,node:[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",key:"10ikf1"}]]};c.node;let d=(0,b.f)(c);a.s(["f",0,d],21357)},63676,a=>{var b=a.i(56420);let c={name:"x",size:24,node:[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]};c.node;let d=(0,b.f)(c);a.s(["X",0,d],63676)}]})(),17046,a=>{a.v({explore:"WkBsia_explore",intro:"WkBsia_intro",journal:"WkBsia_journal",often:"WkBsia_often",results:"WkBsia_results",search:"WkBsia_search",status:"WkBsia_status",topics:"WkBsia_topics"})}]);