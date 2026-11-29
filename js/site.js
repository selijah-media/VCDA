(function(){
const $=(s,r=document)=>r.querySelector(s);
function h(t,a,...k){const e=document.createElement(t);for(const n in a||{}){const v=a[n];if(n==='class')e.className=v;else if(n==='html')e.innerHTML=v;else if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(n,v===true?'':v)}for(const c of k.flat(9))if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}
const NAV=[["Welcome to VCD A","welcome.html"],["VCD Terminology","terminology.html"],["Adobe Illustrator Tutorials","illustrator.html"],["Design Elements and Design Principles Tasks","elements-principles.html",[["Design Elements","elements-principles.html#elements"],["Design Principles","elements-principles.html#principles"]]],["Pre Task: Red Riding Hood","red-riding-hood.html",[["Beginner Level","rrh-beginner.html"],["Confident Level","rrh-confident.html"]]],["Mini Me Character Design","mini-me.html",[["Mini Me","mini-me-a.html"],["*** Mini Me ***","mini-me-b.html"]]],["Written Analysis","written-analysis.html",[["Written Analysis","written-analysis/a/index.html"],["*** Written Analysis ***","written-analysis/b/index.html"]]],["Extra Tasks","extra-tasks.html"]];
/* ---------- PDF viewer (pdf.js loaded on demand, falls back to the browser's own viewer) ---------- */
let pj;
function loadPdfjs(){if(pj)return pj;const q=new URLSearchParams(location.search).get('pdfjs');const sets=q?[q.split(',')]:[["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"],["https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js","https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"]];
 pj=(async()=>{for(const s of sets){try{await new Promise((ok,no)=>{const e=document.createElement('script');e.src=s[0];e.onload=ok;e.onerror=no;document.head.append(e)});if(window.pdfjsLib){pdfjsLib.GlobalWorkerOptions.workerSrc=s[1];return pdfjsLib}}catch(x){}}throw new Error('pdfjs')})();return pj}
function pdfViewer(src,dl){
 let pdf,n=1,z=1,task;
 const box=h('div',{class:'pv',tabindex:'0'});
 const prev=h('button',{onclick:()=>go(-1)},'◀ Prev'),next=h('button',{onclick:()=>go(1)},'Next ▶');
 const inp=h('input',{type:'number',min:1,value:1,'aria-label':'Page number',onchange:()=>{n=Math.max(1,Math.min(pdf.numPages,+inp.value||1));draw()}});
 const tot=h('span',{},'/ …'),zl=h('span',{},'Fit');
 const mk=(t,f,l)=>h('button',{onclick:f,'aria-label':l||t},t);
 const sc=h('div',{class:'scroll'},h('canvas'));const cv=$('canvas',sc);
 const L=h('button',{class:'nav l','aria-label':'Previous page',onclick:()=>go(-1)},'‹'),R=h('button',{class:'nav r','aria-label':'Next page',onclick:()=>go(1)},'›');
 box.append(h('div',{class:'tb'},prev,inp,tot,next,h('span',{class:'sp'}),mk('−',()=>zoom(1/1.25),'Zoom out'),zl,mk('+',()=>zoom(1.25),'Zoom in'),mk('Fit page',()=>{z=1;draw()}),mk('Fit width',fitW),mk('⛶ Full screen',()=>box.requestFullscreen&&box.requestFullscreen()),(dl||[]).map(d=>h('a',{class:'tbdl',href:d[1],download:''},'⬇ '+d[0]))),h('div',{class:'stage'},L,sc,R));
 const dims=async()=>{const p=await pdf.getPage(n),v=p.getViewport({scale:1}),aw=sc.clientWidth-24,ah=sc.clientHeight-24;return{p,v,aw,ah,base:Math.min(aw/v.width,ah/v.height)}};
 async function draw(){if(!pdf||sc.clientWidth<60)return;const{p,v,aw,base}=await dims(),dpr=window.devicePixelRatio||1,s=base*z,r=Math.min(s*dpr,Math.sqrt(1.6e7/(v.width*v.height)));
  const vp=p.getViewport({scale:r});if(task)try{task.cancel()}catch(e){}cv.width=vp.width;cv.height=vp.height;cv.style.width=v.width*s+'px';cv.style.height=v.height*s+'px';
  task=p.render({canvasContext:cv.getContext('2d'),viewport:vp});try{await task.promise}catch(e){}
  inp.value=n;zl.textContent=Math.abs(z-1)<.01?'Fit':Math.round(z*100)+'%';prev.disabled=L.disabled=n<=1;next.disabled=R.disabled=n>=pdf.numPages}
 function go(d){if(!pdf)return;const m=Math.max(1,Math.min(pdf.numPages,n+d));if(m!==n){n=m;sc.scrollTo(0,0);draw()}}
 function zoom(f){z=Math.max(.5,Math.min(6,z*f));draw()}
 async function fitW(){const{v,aw,base}=await dims();z=(aw/v.width)/base;draw()}
 box.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key;if(k==='ArrowRight'||k==='PageDown'){go(1);e.preventDefault()}else if(k==='ArrowLeft'||k==='PageUp'){go(-1);e.preventDefault()}else if(k==='+'||k==='='){zoom(1.25)}else if(k==='-'){zoom(1/1.25)}});
 const zone=e=>{const r=sc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;return z>1.05?0:x<.18?-1:x>.82?1:0};
 sc.addEventListener('click',e=>{box.focus();const d=zone(e);if(d)go(d)});sc.addEventListener('mousemove',e=>{const d=zone(e);sc.classList.toggle('l',d<0);sc.classList.toggle('r',d>0)});
 let tx;sc.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});sc.addEventListener('touchend',e=>{if(z>1.05||tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)go(d<0?1:-1)});
 let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(draw,120)}).observe(sc);
 loadPdfjs().then(l=>l.getDocument(src).promise).then(d=>{pdf=d;tot.textContent='/ '+d.numPages;inp.max=d.numPages;draw()}).catch(()=>{box.replaceChildren(h('div',{class:'fb'},h('p',{},'The slide viewer could not load, so the browser viewer is shown instead.'),h('iframe',{src,title:'Document'})))});
 return box}
/* ---------- image viewer ---------- */
function imgViewer(src){
 let z=1;const img=h('img',{src,alt:''}),sc=h('div',{class:'scroll'},img),zl=h('span',{},'Fit');
 const box=h('div',{class:'pv'});const mk=(t,f)=>h('button',{onclick:f},t);
 const fit=()=>{const nw=img.naturalWidth||1,nh=img.naturalHeight||1,b=Math.min((sc.clientWidth-24)/nw,(sc.clientHeight-24)/nh);return{nw,b}};
 const draw=()=>{const{nw,b}=fit();img.style.width=nw*b*z+'px';img.style.height='auto';zl.textContent=Math.abs(z-1)<.01?'Fit':Math.round(z*100)+'%'};
 box.append(h('div',{class:'tb'},mk('−',()=>{z=Math.max(.5,z/1.25);draw()}),zl,mk('+',()=>{z=Math.min(6,z*1.25);draw()}),mk('Fit page',()=>{z=1;draw()}),mk('Fit width',()=>{const{nw,b}=fit();z=((sc.clientWidth-24)/nw)/b;draw()}),mk('Actual size',()=>{const{b}=fit();z=1/b;draw()})),h('div',{class:'stage'},sc));
 img.onload=draw;new ResizeObserver(draw).observe(sc);return box}
/* ---------- video / YouTube ---------- */
function videoViewer(parts){
 const v=h('video',{controls:true,preload:'metadata',playsinline:true}),tabs=h('div',{class:'vtb'});let rate=1;
 const set=i=>{v.src=parts[i].src;v.load();v.playbackRate=rate;[...tabs.querySelectorAll('button')].forEach((b,j)=>b.classList.toggle('on',j===i))};
 if(parts.length>1)parts.forEach((p,i)=>tabs.append(h('button',{onclick:()=>set(i)},p.l||'Part '+(i+1))));
 const sp=h('select',{'aria-label':'Playback speed',onchange:()=>{rate=+sp.value;v.playbackRate=rate}},[.75,1,1.25,1.5,2].map(x=>h('option',{value:x,selected:x===1},x+'×')));
 v.addEventListener('loadedmetadata',()=>v.playbackRate=rate);
 tabs.append(h('span',{},'Speed '),sp);set(0);return h('div',{class:'vv'},v,tabs)}
function ytViewer(id){return h('div',{class:'vv'},h('iframe',{class:'yt',src:'https://www.youtube-nocookie.com/embed/'+id+'?rel=0',title:'YouTube video',allow:'accelerometer; encrypted-media; picture-in-picture; fullscreen',allowfullscreen:true}),h('div',{class:'vtb'},h('a',{class:'btn',href:'https://www.youtube.com/watch?v='+id,target:'_blank',rel:'noopener'},'Open on YouTube ↗')))}
function mount(i,inl){return i.k==='pdf'?pdfViewer(i.src,inl?i.dl:null):i.k==='video'?videoViewer(i.parts):i.k==='youtube'?ytViewer(i.id):imgViewer(i.src)}
function dlBtns(i){return (i.dl||[]).map(d=>h('a',{class:'btn',href:d[1],download:''},'⬇ '+d[0]))}
function openViewer(i){
 const close=()=>{ov.remove();document.body.style.overflow='';document.removeEventListener('keydown',esc)};const esc=e=>{if(e.key==='Escape')close()};
 const body=h('div',{class:'ovbody'},mount(i)),ov=h('div',{class:'ov',role:'dialog','aria-label':i.t},h('div',{class:'ovbar'},h('b',{},i.t),dlBtns(i),h('button',{class:'btn blue',onclick:close},'✕ Close')),body);
 document.body.append(ov);document.body.style.overflow='hidden';document.addEventListener('keydown',esc);const pv=$('.pv',ov);if(pv)pv.focus()}
/* ---------- page pieces ---------- */
const LBL={pdf:'View',video:'Watch',youtube:'Watch',image:'View'};
function resRow(i){return h('div',{class:'res'},h('div',{class:'t'},i.t,i.d&&h('small',{},i.d)),i.k==='link'?h('a',{class:'btn blue',href:i.url,target:'_blank',rel:'noopener'},'Open link ↗'):i.k==='page'?h('a',{class:'btn blue',href:i.url},'View'):i.k==='file'?null:h('button',{class:'btn blue',onclick:()=>openViewer(i)},LBL[i.k]),dlBtns(i))}
function accItem(i){const b=h('div',{class:'body'}),d=h('details',{},h('summary',{},i.t),b);let m=0;d.addEventListener('toggle',()=>{if(d.open)setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'start'}),60);if(d.open&&!m){m=1;b.append(mount(i.media),h('div',{class:'btnrow'},i.view&&h('button',{class:'btn blue',onclick:()=>openViewer(i.view)},'View task sheet'),dlBtns(i.view||i)))}});return d}
const R={
 cards:b=>h('div',{class:'cards'},b.items.map(i=>h('a',{class:'tile',href:i.href},h('h2',{},i.t),i.d&&h('p',{},i.d)))),
 group:b=>h('h2',{class:'grp'},b.tt),text:b=>h('p',{html:b.html}),
 opt:b=>h('div',{class:'opt'},h('b',{},b.tt),b.items.map(resRow)),
 res:b=>b.items.map(resRow),acc:b=>b.items.map(accItem),
 split:b=>{const col=x=>h('div',{class:'col'},[].concat(x).map(i=>{const m=mount(i,true);if(i.k==='pdf')m.classList.add('tall');return i.k==='pdf'?m:h('div',{},m,(i.dl||[]).length?h('div',{class:'btnrow'},dlBtns(i)):null)}));return h('div',{class:'split2'},col(b.left),col(b.right))},
 html:b=>h('div',{html:b.html}),
 split4:b=>{const l=mount(b.left,true);l.classList.add('tall');const tabs=h('div',{class:'tabs'}),panels=b.tabs.map(t=>h('div',{class:'panel',id:t.id},t.items.map(accItem)));
  const sel=k=>{b.tabs.forEach((t,j)=>{tabs.children[j].classList.toggle('on',j===k);panels[j].hidden=j!==k})};
  b.tabs.forEach((t,j)=>tabs.append(h('button',{class:'tab',onclick:()=>{sel(j);history.replaceState(null,'','#'+t.id)}},t.t)));
  const fromHash=()=>{const j=b.tabs.findIndex(t=>'#'+t.id===location.hash);sel(j<0?0:j)};fromHash();addEventListener('hashchange',fromHash);
  return h('div',{class:'split2 stick'},h('div',{class:'col sl'},l),h('div',{class:'col'},tabs,panels))}
};
function menu(){const close=()=>{m.remove();s.remove()};const s=h('div',{class:'scrim',onclick:close}),m=h('nav',{class:'menu','aria-label':'Site menu'},h('button',{class:'btn blue',onclick:close,style:'float:right'},'✕ Close'),h('h2',{},'Site menu'),h('a',{href:'index.html'},'Home'),NAV.map(n=>[h('a',{href:n[0]&&n[1]},n[0]),(n[2]||[]).map(s2=>h('a',{class:'sub',href:s2[1]},s2[0]))]));document.body.append(s,m);$('a',m).focus()}
const P=window.PAGE;document.title=P.title+' – Junior VCD';
const root=$('#root');
root.append(h('div',{class:'bar'},h('a',{class:'brand',href:'index.html'},'Junior VCD'),P.parent&&h('a',{class:'btn blue',href:P.parent[1]},'← Back to '+P.parent[0]),P.id!=='home'&&h('a',{class:'btn',href:'index.html'},'Home'),h('button',{class:'btn ghost',onclick:menu},'☰ Menu')),
 h('main',{class:'page'+(P.wide?' wide':'')},h('h1',{},P.title),P.lead&&h('p',{class:'lead'},P.lead),P.blocks.map(b=>R[b.t](b))));
})();
