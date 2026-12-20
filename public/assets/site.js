(function(){
var PATHIMG={women:'assets/img/walk.jpg',men:'assets/img/man.jpg',longevity:'assets/img/corridor.jpg'};
var s={path:'women',sent:false};
function flags(){return{isW:s.path==='women',isM:s.path==='men',isL:s.path==='longevity',open:!s.sent,sent:s.sent};}
function apply(){var f=flags();document.querySelectorAll('[data-if]').forEach(function(e){e.hidden=!f[e.getAttribute('data-if')];});
 var im=document.querySelector('[data-path-img]');if(im&&im.getAttribute('src')!==PATHIMG[s.path]){im.classList.add('swap');setTimeout(function(){im.src=PATHIMG[s.path];im.classList.remove('swap');},260);}}
var ACT={pickW:function(){s.path='women';},pickM:function(){s.path='men';},pickL:function(){s.path='longevity';},send:function(){s.sent=true;},reset:function(){s.sent=false;}};
document.addEventListener('click',function(e){var a=e.target.closest('[data-act]');if(a){ACT[a.getAttribute('data-act')]();apply();if(a.getAttribute('data-act')==='send')window.scrollTo({top:0,behavior:'smooth'});return;}
 var p=e.target.closest('[data-pick]');if(p){var k=p.getAttribute('data-pick');document.querySelectorAll('[data-pick="'+k+'"]').forEach(function(b){var on=b===p;b.setAttribute('aria-pressed',on);var d=b.querySelector('.dot');if(d)d.hidden=!on;});}});
// preselect topic from ?topic=
var q=new URLSearchParams(location.search).get('topic');if(q){document.querySelectorAll('[data-pick="topic"]').forEach(function(b){if(b.textContent.trim().toLowerCase()===q.toLowerCase())b.click();});}
apply();
})();
(function(){
function ph(im){if(im.dataset.ph)return;im.dataset.ph=1;var d=document.createElement('div');d.className='slot';d.style.cssText=im.style.cssText+';display:flex;align-items:center;justify-content:center;text-align:center;padding:16px;background:#E8ECE7;color:#5B6B7A;font:300 13px/1.5 Soehne,"Hanken Grotesk",sans-serif';d.textContent='Photo unavailable';if(im.hasAttribute('data-path-img'))return;im.replaceWith(d);}
document.querySelectorAll('img').forEach(function(im){im.addEventListener('error',function(){ph(im);});if(im.complete&&im.naturalWidth===0&&im.getAttribute('loading')!=='lazy')ph(im);});
})();

(function(){var f=document.querySelector('[data-film]');if(!f)return;if(!/^https?:$/.test(location.protocol)||/claude/.test(location.hostname))return;var id=f.getAttribute('data-film');var i=document.createElement('iframe');i.title='AsandraMD film';i.allow='autoplay; encrypted-media';i.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&mute=1&loop=1&playlist='+id+'&controls=0&modestbranding=1&rel=0&playsinline=1';f.insertBefore(i,f.firstChild);})();

var SITE_INDEX=[["Our approach", "approach", "AsandraMD", []], ["The care team", "care-team", "AsandraMD", []], ["Dr. Asandra", "dr-asandra", "AsandraMD", []], ["How it works", "how-it-works", "AsandraMD", []], ["Home", "./", "AsandraMD", []], ["Bioidentical vs synthetic", "journal-bioidentical", "Journal", ["Bioidentical vs synthetic hormones: what is the difference?", "Do you need progesterone in menopause?"]], ["Patch, gel, pill, injection or pellet", "journal-forms", "Journal", ["Injections, gel or pellets: which testosterone is best?", "Is vaginal estradiol enough, or do you also need it orally?"]], ["Is hormone therapy safe?", "journal-hrt-safety", "Journal", []], ["Perimenopause, and the woman who no longer feels like herself", "journal-perimenopause", "Journal", ["Why is it always 3 a.m.?", "Joint pain, frozen shoulder, itchy skin: is it menopause?"]], ["Journal", "journal", "Journal", []], ["Locations", "locations", "AsandraMD", []], ["Advanced diagnostics", "longevity-diagnostics", "Longevity", []], ["Longevity", "longevity", "Longevity", []], ["Andropause", "men-andropause", "Men", []], ["Belly fat and weight", "men-belly-fat-and-weight", "Men", []], ["Brain fog, mood and motivation", "men-brain-fog-mood-and-motivation", "Men", []], ["Erectile dysfunction", "men-erectile-dysfunction", "Men", []], ["Losing muscle and strength", "men-losing-muscle-and-strength", "Men", []], ["Low energy and fatigue", "men-low-energy-and-fatigue", "Men", []], ["Low libido", "men-low-libido", "Men", []], ["Low testosterone", "men-low-testosterone", "Men", []], ["Symptoms", "men-symptoms", "Men", []], ["Testosterone replacement therapy", "men-trt", "Men", []], ["Men", "men", "Men", []], ["GLP-1 weight loss", "peptides-glp-1", "Longevity", []], ["Sermorelin", "peptides-sermorelin", "Longevity", ["Sermorelin: a better approach to management of adult-onset growth hormone insufficiency?"]], ["Peptide therapy", "peptides", "Longevity", ["Sermorelin: a better approach to management of adult-onset growth hormone insufficiency?"]], ["Request a consultation", "request", "AsandraMD", []], ["Videos and talks", "videos", "Journal", []], ["BHRT", "women-bhrt", "Women", []], ["Bleeding after menopause", "women-bleeding-after-menopause", "Women", []], ["Brain fog", "women-brain-fog", "Women", []], ["Frozen shoulder and joint pain", "women-frozen-shoulder-and-joint-pain", "Women", []], ["Hot flashes", "women-hot-flashes", "Women", []], ["Menopause", "women-menopause", "Women", []], ["Mood, anxiety and rage", "women-mood-anxiety-and-rage", "Women", []], ["Night sweats", "women-night-sweats", "Women", []], ["Perimenopause", "women-perimenopause", "Women", []], ["Sleep problems", "women-sleep-problems", "Women", []], ["Symptoms", "women-symptoms", "Women", []], ["Testosterone for women", "women-testosterone", "Women", []], ["Vaginal dryness and painful sex", "women-vaginal-dryness-and-painful-sex", "Women", []], ["Women", "women", "Women", []]];

(function(){
var RM=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
var $=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
/* classify */
$('a,button').forEach(function(e){var st=e.getAttribute('style')||'';
 if(/text-transform:uppercase/.test(st)&&/background:(#0A2540|#fff)/.test(st)&&/letter-spacing:\.16em/.test(st)){e.classList.add('btn');if(/background:#fff/.test(st))e.classList.add('btn-inv');if(!e.closest('header')&&!e.querySelector('.arr')){var a=document.createElement('span');a.className='arr';a.textContent='→';e.appendChild(a);}}
 else if(e.tagName==='A'&&/border-bottom:1px solid #8FBFA3/.test(st))e.classList.add('tl');
 else if(e.tagName==='A'&&/border-top:1px solid #0A2540/.test(st)&&/flex-direction:column/.test(st))e.classList.add('door');
 else if(e.tagName==='A'&&/justify-content:space-between/.test(st)&&/border-top/.test(st))e.classList.add(/flex-wrap:wrap;justify-content:space-between;align-items:flex-end/.test(st)?'next':'rowl');
 else if(e.tagName==='A'&&/border:1px solid/.test(st)&&/padding:13px 20px/.test(st))e.classList.add('chip');
 if(e.hasAttribute('data-pick'))e.classList.add('pill');});
$('main a').forEach(function(a){var f=a.firstElementChild;if(f&&(f.tagName==='IMG'||f.classList.contains('slot')))a.classList.add('card');});
$('div[style*="flex:1 1 170px"]').forEach(function(d){d.classList.add('step');});
/* arrows */
$('.tl,.rowl,.door,.next').forEach(function(a){var w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),n,last;while(n=w.nextNode()){if(n.nodeValue.indexOf('→')>-1)last=n;}if(last){var i=last.nodeValue.lastIndexOf('→');var sp=document.createElement('span');sp.className='arr';sp.textContent='→';var rest=last.splitText(i);rest.nodeValue=rest.nodeValue.slice(1);last.parentNode.insertBefore(sp,rest);}});
/* image wrappers */
$('main img').forEach(function(im){if(im.hasAttribute('data-path-img'))return;var w=document.createElement('span');w.className='iw';im.parentNode.insertBefore(w,im);w.appendChild(im);});
/* header: progress, hide on scroll down, mega menu, burger */
var h=document.querySelector('header');var pr=document.createElement('div');pr.className='progress';document.body.appendChild(pr);
var tt=document.createElement('button');tt.className='totop';tt.setAttribute('aria-label','Back to top');tt.textContent='↑';document.body.appendChild(tt);tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:RM?'auto':'smooth'});});
var ly=0;function sc(){var y=window.scrollY,max=document.documentElement.scrollHeight-innerHeight;pr.style.transform='scaleX('+(max>0?y/max:0)+')';if(h){h.classList.toggle('scrolled',y>8);h.classList.toggle('hide',y>600&&y>ly&&!document.body.classList.contains('menu-open')&&!mega.classList.contains('on'));}tt.classList.toggle('on',y>900);ly=y;
 if(!RM)$('.film,[data-par]').forEach(function(e){var r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)e.style.backgroundPositionY=(50+(r.top/innerHeight)*-12)+'%';});}
var MENU={'Dr. Asandra':['dr-asandra','recep',[['About Dr. Asandra','dr-asandra'],['Our approach','approach'],['The care team','care-team']]],'Women':['women','walk',[['Perimenopause','women-perimenopause'],['Menopause','women-menopause'],['BHRT','women-bhrt'],['Testosterone for women','women-testosterone'],['Symptoms','women-symptoms']],[['Hot flashes','women-hot-flashes'],['Night sweats','women-night-sweats'],['Sleep problems','women-sleep-problems'],['Brain fog','women-brain-fog'],['Mood, anxiety and rage','women-mood-anxiety-and-rage'],['Frozen shoulder and joint pain','women-frozen-shoulder-and-joint-pain'],['Vaginal dryness and painful sex','women-vaginal-dryness-and-painful-sex'],['Bleeding after menopause','women-bleeding-after-menopause']]],'Men':['men','man',[['Andropause','men-andropause'],['Low testosterone','men-low-testosterone'],['Testosterone replacement therapy','men-trt'],['Symptoms','men-symptoms']],[['Low energy and fatigue','men-low-energy-and-fatigue'],['Low libido','men-low-libido'],['Erectile dysfunction','men-erectile-dysfunction'],['Losing muscle and strength','men-losing-muscle-and-strength'],['Belly fat and weight','men-belly-fat-and-weight'],['Brain fog, mood and motivation','men-brain-fog-mood-and-motivation']]],'Longevity':['longevity','corridor',[['Longevity medicine','longevity'],['Advanced diagnostics','longevity-diagnostics'],['Peptide therapy','peptides']]],'Journal':['journal','lounge',[['Is hormone therapy safe?','journal-hrt-safety'],['Perimenopause, and the woman who no longer feels like herself','journal-perimenopause'],['Bioidentical vs synthetic','journal-bioidentical'],['Patch, gel, pill, injection or pellet','journal-forms'],['Videos and talks','videos']]]};
var mega=document.createElement('div');mega.className='mega';if(h){h.style.position='sticky';h.appendChild(mega);}
var hideT;function openM(a){var m=MENU[a.textContent.trim()];if(!m)return;clearTimeout(hideT);$('header nav a').forEach(function(x){x.classList.toggle('open',x===a);});
 mega.innerHTML='<div class="mega-in"><div class="lead"><h4>'+a.textContent.trim()+'</h4><a class="tl" href="'+m[0]+'" style="font:400 14px Soehne,Hanken Grotesk,sans-serif;border-bottom:1px solid #8FBFA3;padding-bottom:6px;align-self:flex-start">Overview <span class="arr">→</span></a></div><ul>'+m[2].map(function(l,i){return '<li style="--i:'+i+'"><a href="'+l[1]+'">'+l[0]+'<span>Read →</span></a></li>';}).join('')+(m[3]?'<li class="sym" style="--i:'+m[2].length+'"><div>'+m[3].map(function(l){return '<a href="'+l[1]+'">'+l[0]+'</a>';}).join('')+'</div></li>':'')+'</ul><figure><img src="assets/img/'+m[1]+'.jpg" alt=""></figure></div>';
 mega.classList.remove('on');void mega.offsetWidth;mega.classList.add('on');}
function closeM(){hideT=setTimeout(function(){mega.classList.remove('on');$('header nav a').forEach(function(x){x.classList.remove('open');});},180);}
$('header nav a').forEach(function(a){a.addEventListener('mouseenter',function(){if(innerWidth>980)openM(a);});a.addEventListener('focus',function(){if(innerWidth>980)openM(a);});});
if(h){h.addEventListener('mouseleave',closeM);mega.addEventListener('mouseenter',function(){clearTimeout(hideT);});document.addEventListener('keydown',function(e){if(e.key==='Escape'){mega.classList.remove('on');document.body.classList.remove('menu-open');}});
 var b=document.createElement('button');b.className='burger';b.setAttribute('aria-label','Menu');b.innerHTML='<i></i><i></i>';h.firstElementChild.appendChild(b);
 var mm=document.createElement('div');mm.className='mmenu';mm.innerHTML=Object.keys(MENU).map(function(k,i){var m=MENU[k];return '<details><summary style="--i:'+i+'">'+k+'</summary><a href="'+m[0]+'">Overview</a>'+m[2].map(function(l){return '<a href="'+l[1]+'">'+l[0]+'</a>';}).join('')+(m[3]?m[3].map(function(l){return '<a class="sub" href="'+l[1]+'">'+l[0]+'</a>';}).join(''):'')+'<div style="height:14px"></div></details>';}).join('')+'<div class="util"><a href="how-it-works">How it works</a><a href="locations">Locations</a></div>';document.body.appendChild(mm);
 b.addEventListener('click',function(){document.body.classList.toggle('menu-open');});}
window.addEventListener('scroll',sc,{passive:true});sc();
/* ripple */
document.addEventListener('pointerdown',function(e){var t=e.target.closest('.btn,.pill,.chip');if(!t||RM)return;var r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');s.className='rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';if(getComputedStyle(t).position==='static')t.style.position='relative';t.style.overflow='hidden';t.appendChild(s);setTimeout(function(){s.remove();},750);});
/* tabs state + chips */
function tabs(){var on={pickW:'isW',pickM:'isM',pickL:'isL'};$('[data-act^=pick]').forEach(function(b){var el=document.querySelector('[data-if="'+on[b.getAttribute('data-act')]+'"]');b.classList.toggle('on',!!el&&!el.hidden);});}
document.addEventListener('click',function(){setTimeout(tabs,0);});tabs();
$('.chip').forEach(function(c,i){if(i===0)c.classList.add('on');c.addEventListener('click',function(e){e.preventDefault();$('.chip').forEach(function(x){x.classList.remove('on');});c.classList.add('on');var t=c.textContent.trim();$('#articles .card, section .card').forEach(function(k){if(!k.closest('main'))return;var lab=k.textContent;var show=t==='All'||lab.indexOf(t)>-1;if(k.closest('section')&&k.closest('section').querySelector('h2')&&/question/i.test(k.closest('section').querySelector('h2').textContent)){k.style.transition='opacity .4s';k.style.opacity=show?1:.25;}});});});
/* submit with loading */
document.addEventListener('click',function(e){var b=e.target.closest('[data-act="send"]');if(!b||b.dataset.ready)return;e.stopPropagation();e.preventDefault();b.classList.add('loading');var o=b.firstChild.nodeValue;b.firstChild.nodeValue='Sending';setTimeout(function(){b.dataset.ready=1;b.classList.remove('loading');b.firstChild.nodeValue=o;b.click();delete b.dataset.ready;},900);},true);
/* journal search */
var jq=document.getElementById('jq');if(jq){var f=jq.closest('form');var box=document.createElement('div');box.className='results';f.parentNode.insertBefore(box,f.nextSibling);f.addEventListener('submit',function(e){e.preventDefault();});
 function run(){var q=jq.value.trim().toLowerCase();if(q.length<2){box.innerHTML='';return;}var out=[];SITE_INDEX.forEach(function(p){if(p[0].toLowerCase().indexOf(q)>-1)out.push([p[0],p[1],p[2]]);p[3].forEach(function(x){if(x.toLowerCase().indexOf(q)>-1)out.push([x,p[1],p[0]]);});});out=out.slice(0,7);box.innerHTML=out.length?out.map(function(o,i){return '<a href="'+o[1]+'" style="animation-delay:'+i*40+'ms">'+o[0].replace(/</g,'&lt;')+'<span>'+o[2]+' →</span></a>';}).join(''):'<p>No answer for that yet. Try a symptom, a treatment or a question.</p>';}
 jq.addEventListener('input',run);var sb=f.querySelector('button');if(sb)sb.addEventListener('click',run);}
/* accordions */
$('details').forEach(function(d){var s=d.querySelector('summary'),c=s&&s.nextElementSibling;if(!c||RM||d.closest('.mmenu'))return;s.addEventListener('click',function(e){e.preventDefault();if(d.open){var a=c.animate([{height:c.offsetHeight+'px',opacity:1},{height:'0px',opacity:0}],{duration:300,easing:'ease'});c.style.overflow='hidden';a.onfinish=function(){d.open=false;c.style.overflow='';};}else{d.open=true;c.style.overflow='hidden';var hh=c.offsetHeight;c.animate([{height:'0px',opacity:0},{height:hh+'px',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=function(){c.style.overflow='';};}});});
/* marquee */
$('section').forEach(function(sx){var d=sx.firstElementChild;if(!d||!d.firstElementChild||d.firstElementChild.textContent.trim()!=='Featured in'||RM)return;var sp=$('span',d).slice(1);var mq=document.createElement('div');mq.className='mq';var tr=document.createElement('div');sp.forEach(function(x){tr.appendChild(x);});sp.forEach(function(x){tr.appendChild(x.cloneNode(true));});mq.appendChild(tr);d.style.flexWrap='nowrap';d.appendChild(mq);});
/* count up */
function count(el){if(el.dataset.end!==undefined)return;var m=el.textContent.trim().match(/^([1-9][\d,]*)(\+?)$/);if(!m||RM)return;var fin=m[1]+m[2],end=parseInt(m[1].replace(/,/g,''),10),t0=null;el.dataset.end=fin;function st(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1400),v=Math.round(end*(1-Math.pow(1-p,3)));el.textContent=p<1?v.toLocaleString('en-US')+m[2]:fin;if(p<1)requestAnimationFrame(st);}requestAnimationFrame(st);setTimeout(function(){el.textContent=fin;},2200);}
/* reveal */
var els=[];$('main section > div > *, main > div, .prose > *').forEach(function(e){if(e.closest('main>section:first-child')&&e.tagName==='H1')return;els.push(e);});
$('main section > div > div[style*="flex-wrap:wrap"] > *').forEach(function(e){if(els.indexOf(e)<0&&!e.hasAttribute('data-if'))els.push(e);});
if(!('IntersectionObserver' in window)||RM){$('.iw').forEach(function(w){w.classList.add('in');});}else{
 els.forEach(function(e){var i=Array.prototype.indexOf.call(e.parentNode.children,e);e.style.setProperty('--d',Math.min(i,6)*90+'ms');e.classList.add('rv');});
 var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');$('span',x.target).forEach(function(s){if(parseInt(s.style.fontSize)>=0||/clamp\((4|5)\d/.test(s.getAttribute('style')||''))count(s);});io.unobserve(x.target);}});},{rootMargin:'0px 0px -6% 0px',threshold:.04});
 els.forEach(function(e){io.observe(e);});$('.iw').forEach(function(w){io.observe(w);});
 setTimeout(function(){els.concat($('.iw')).forEach(function(e){var r=e.getBoundingClientRect();if(r.top<innerHeight)e.classList.add('in');});},1000);}
/* page transitions */
document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||RM||e.metaKey||e.ctrlKey||a.target==='_blank')return;var u=a.getAttribute('href');if(!/^(\.\/|[a-z0-9-]+)([?#].*)?$/.test(u))return;e.preventDefault();document.body.classList.add('leaving');setTimeout(function(){location.href=u;},210);});
window.addEventListener('pageshow',function(){document.body.classList.remove('leaving','menu-open');});
})();
(function(){
function slug(t){return t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
var first=null;document.querySelectorAll('main section span').forEach(function(s){if(!first&&s.textContent.trim()==='Featured in')first=s;});if(!first)return;
var box=first.closest('div');var names={};box.querySelectorAll('span').forEach(function(s){var t=s.textContent.trim();if(t&&t!=='Featured in')names[t]=1;});
Object.keys(names).forEach(function(n){var tries=({'the-doctors':['png'],'health-uncensored-with-dr-drew':['png']})[slug(n)]||['svg','png'];(function next(){var ext=tries.shift();if(!ext)return;var im=new Image();im.onload=function(){box.querySelectorAll('span').forEach(function(s){if(s.textContent.trim()===n){s.textContent='';var i=document.createElement('img');i.src=im.src;i.alt=n;s.appendChild(i);}});};im.onerror=next;im.src='assets/logos/'+slug(n)+'.'+ext;})();});
})();

/* hero film: plays with sound on hover (muted until the first click if the browser requires it) */
(function(){var h=document.querySelector('.hf-p');if(!h)return;var v=h.querySelector('video.hf-vid'),b=h.querySelector('[data-filmbtn]'),s=h.querySelector('[data-snd]');if(!v)return;
var pin=false,want=true,t=b&&b.querySelector('span'),st=s&&s.querySelector('span');
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function label(){h.classList.toggle('muted',v.muted);if(st)st.textContent=h.classList.contains('needtap')?'Click for sound':(v.muted?'Sound off':'Sound on');}
function on(){h.classList.add('playing');v.muted=!want;var p=v.play();
 if(p&&p.catch)p.catch(function(){v.muted=true;if(want)h.classList.add('needtap');label();var q=v.play();if(q&&q.catch)q.catch(function(){h.classList.remove('playing');});});label();}
function off(){h.classList.remove('playing');v.pause();}
function unlock(){if(want&&v.muted&&h.classList.contains('playing')){v.muted=false;}h.classList.remove('needtap');label();}
document.addEventListener('pointerdown',function(e){if(s&&s.contains(e.target))return;if(h.classList.contains('needtap'))unlock();},true);
document.addEventListener('keydown',function(){if(h.classList.contains('needtap'))unlock();},true);
if(!still&&window.matchMedia&&matchMedia('(hover:hover)').matches){h.addEventListener('mouseenter',function(){if(!pin)on();});h.addEventListener('mouseleave',function(){if(!pin)off();});}
if(s)s.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(h.classList.contains('needtap')){want=true;h.classList.remove('needtap');v.muted=false;}else{want=!want;v.muted=!want;}label();});
if(!b&&window.matchMedia&&!matchMedia('(hover:hover)').matches)h.addEventListener('click',function(e){if(e.target.closest('a,button'))return;pin=!pin;if(pin){want=true;h.classList.remove('needtap');on();}else off();});
if(b)b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();pin=!pin;h.classList.toggle('pinned',pin);b.setAttribute('aria-pressed',pin?'true':'false');if(pin){want=true;h.classList.remove('needtap');on();t.textContent='Stop the film';}else{t.textContent='Watch the film';if(!h.matches(':hover'))off();}});
})();

/* video cards: each still links to that video's own page */
(function(){var imgs=document.querySelectorAll('img[data-vhref]');if(!imgs.length)return;
Array.prototype.forEach.call(imgs,function(im){var href=im.getAttribute('data-vhref'),w=im.closest('.iw')||im,s=document.createElement('span');s.className='vth';w.parentNode.insertBefore(s,w);s.appendChild(w);
 var len=im.getAttribute('data-vlen');if(len){var t=document.createElement('span');t.className='vth-t';t.textContent=len;s.appendChild(t);}
 var host=im.closest('a');if(host){host.setAttribute('href',href);return;}
 host=im.closest('.card')||s;host.style.cursor='pointer';host.setAttribute('role','link');host.setAttribute('tabindex','0');
 function go(){location.href=href;}host.addEventListener('click',go);host.addEventListener('keydown',function(e){if(e.key==='Enter')go();});});
})();

/* paths v2: open the door under the pointer, on focus, or on tap */
(function(){var cs=document.querySelectorAll('.pth-c');if(!cs.length)return;function open(c){Array.prototype.forEach.call(cs,function(x){x.classList.toggle('on',x===c);});}
var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
Array.prototype.forEach.call(cs,function(c){if(fine)c.addEventListener('mouseenter',function(){open(c);});c.addEventListener('focusin',function(){open(c);});c.addEventListener('click',function(e){if(!c.classList.contains('on')){e.preventDefault();open(c);}});});})();
