/* ===== v6.2: просмотр фото и документов внутри программы ===== */
window.__viewItems=function(p){return[...(p.photo?[{name:'Главное фото',mime:'image/jpeg',data:p.photo,cap:fullName(p)}]:[]),...(p.gallery||[])];};
function __mkViewer(){
async function openItem(it){const b=await(await fetch(it.data)).blob(),u=URL.createObjectURL(b);window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),120000);}
async function downloadItem(it){const b=await(await fetch(it.data)).blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=it.name||'file';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
let dlg,stage,img,frame,pre,card,cnt,capEl,zl,btnZ=[],navP,navN;
let items=[],idx=0,S=1,TX=0,TY=0,ROT=0,NW=1,NH=1,fitMode=true,blobUrl=null,tok=0,prevFocus=null;
const isImg=it=>(it.mime||'').startsWith('image/');
const isPdf=it=>it.mime==='application/pdf'||/\.pdf$/i.test(it.name||'');
const isTxt=it=>(it.mime||'').startsWith('text/')||/\.(txt|md|csv)$/i.test(it.name||'');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sz=()=>[stage.clientWidth||1,stage.clientHeight||1];
const dims=()=>ROT%180?[NH,NW]:[NW,NH];
const fit=()=>{const[sw,sh]=sz(),[w,h]=dims();return Math.min(sw/w,sh/h,1);};
const minS=()=>fit(),maxS=()=>Math.max(8,fit()*8);
function apply(){const[sw,sh]=sz(),[w,h]=dims();const mx=Math.max(0,(w*S-sw)/2),my=Math.max(0,(h*S-sh)/2);TX=clamp(TX,-mx,mx);TY=clamp(TY,-my,my);
img.style.transform='translate(calc(-50% + '+TX+'px), calc(-50% + '+TY+'px)) scale('+S+') rotate('+ROT+'deg)';
stage.classList.toggle('can',mx>0||my>0);zl.textContent=Math.round(S*100)+'%';}
function toFit(){S=fit();TX=TY=0;fitMode=true;apply();}
function zoomAt(f,mx,my){const[sw,sh]=sz(),ns=clamp(S*f,minS(),maxS()),r=ns/S,cx=(mx==null?sw/2:mx)-sw/2,cy=(my==null?sh/2:my)-sh/2;TX=cx-r*(cx-TX);TY=cy-r*(cy-TY);S=ns;fitMode=S<=minS()*1.001;if(fitMode){TX=TY=0;}apply();}
function setZoomEnabled(on){btnZ.forEach(b=>b.disabled=!on);zl.style.visibility=on?'':'hidden';}
function clearView(){tok++;img.hidden=true;img.removeAttribute('src');frame.hidden=true;frame.src='about:blank';pre.hidden=true;pre.textContent='';card.hidden=true;card.innerHTML='';if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null;}}
function fmtSize(n){n=+n||0;return n>1048576?(n/1048576).toFixed(1)+' МБ':n>1024?Math.round(n/1024)+' КБ':n?n+' Б':'';}
function show(i){const n=items.length;idx=(i%n+n)%n;const it=items[idx];clearView();const my=tok;
cnt.textContent=n>1?(idx+1)+' / '+n:'';capEl.textContent=(it.cap?it.cap+' — ':'')+(it.name||'');navP.hidden=navN.hidden=n<2;ROT=0;
if(isImg(it)){setZoomEnabled(true);img.hidden=false;img.onload=()=>{if(my!==tok)return;NW=img.naturalWidth||800;NH=img.naturalHeight||600;toFit();};img.src=it.data;}
else{setZoomEnabled(false);zl.textContent='';
if(isPdf(it)){fetch(it.data).then(r=>r.blob()).then(b=>{if(my!==tok)return;blobUrl=URL.createObjectURL(new Blob([b],{type:'application/pdf'}));frame.src=blobUrl;frame.hidden=false;});}
else if(isTxt(it)){fetch(it.data).then(r=>r.text()).then(t=>{if(my!==tok)return;pre.textContent=t.length>200000?t.slice(0,200000)+'\n…':t;pre.hidden=false;});}
else{card.hidden=false;const ext=document.createElement('div');ext.className='ivext';ext.textContent=((it.name||'').split('.').pop()||'файл').slice(0,5).toUpperCase();const nm=document.createElement('div');nm.className='ivnm';nm.textContent=it.name||'';const sub=document.createElement('div');sub.className='ivsub';sub.textContent='Предпросмотр для этого типа файла недоступен. '+fmtSize(it.size);
const row=document.createElement('div');row.className='ivrow';const b1=document.createElement('button');b1.type='button';b1.textContent='Скачать';b1.onclick=()=>downloadItem(it);const b2=document.createElement('button');b2.type='button';b2.textContent='Открыть в новой вкладке';b2.onclick=()=>openItem(it);row.append(b1,b2);card.append(ext,nm,sub,row);}}}
function build(){dlg=document.createElement('dialog');dlg.id='imgView';
const bar=document.createElement('div');bar.className='ivbar';cnt=document.createElement('span');cnt.className='ivcnt';capEl=document.createElement('span');capEl.className='ivcap';const sp=document.createElement('span');sp.className='ivsp';
const mk=(t,tt,fn,z)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.title=tt;b.onclick=fn;if(z)btnZ.push(b);bar.appendChild(b);return b;};
bar.append(cnt,capEl,sp);zl=document.createElement('span');zl.className='ivzl';bar.appendChild(zl);
mk('−','Уменьшить (клавиша −)',()=>zoomAt(1/1.25),1);mk('+','Увеличить (клавиша +)',()=>zoomAt(1.25),1);mk('По размеру','Вписать в окно (клавиша 0)',toFit,1);mk('100%','Реальный размер (клавиша 1)',()=>{const[sw,sh]=sz();zoomAt(clamp(1,minS(),maxS())/S);},1);
mk('↻','Повернуть (клавиша R)',()=>{ROT=(ROT+90)%360;toFit();},1);
mk('↓','Скачать файл',()=>downloadItem(items[idx]));mk('↗','Открыть в новой вкладке',()=>openItem(items[idx]));mk('✕','Закрыть (Esc)',()=>dlg.close());
stage=document.createElement('div');stage.className='ivstage';img=document.createElement('img');img.className='ivimg';img.alt='';img.draggable=false;
frame=document.createElement('iframe');frame.className='ivfr';frame.hidden=true;pre=document.createElement('pre');pre.className='ivtxt';pre.hidden=true;card=document.createElement('div');card.className='ivcard';card.hidden=true;
navP=document.createElement('button');navP.type='button';navP.className='ivnav prev';navP.textContent='‹';navP.title='Предыдущий (←)';navP.onclick=e=>{e.stopPropagation();show(idx-1);};
navN=document.createElement('button');navN.type='button';navN.className='ivnav next';navN.textContent='›';navN.title='Следующий (→)';navN.onclick=e=>{e.stopPropagation();show(idx+1);};
stage.append(img,frame,pre,card,navP,navN);dlg.append(bar,stage);document.body.appendChild(dlg);
stage.addEventListener('wheel',e=>{if(img.hidden)return;e.preventDefault();let dy=e.deltaY;if(e.deltaMode===1)dy*=16;const r=stage.getBoundingClientRect();zoomAt(Math.exp(-dy*(e.ctrlKey?.01:.0015)),e.clientX-r.left,e.clientY-r.top);},{passive:false});
const P=new Map();let moved=0,pd=0,dt=null;
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,iframe,pre,.ivcard'))return;dt=e.target;stage.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;if(P.size===2){const a=[...P.values()];pd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}stage.classList.add('drag');});
stage.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o||img.hidden)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;moved+=Math.abs(dx)+Math.abs(dy);
if(P.size===1){o.x=e.clientX;o.y=e.clientY;TX+=dx;TY+=dy;apply();}
else if(P.size===2){o.x=e.clientX;o.y=e.clientY;const a=[...P.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pd>0&&d>0){const r=stage.getBoundingClientRect();zoomAt(d/pd,(a[0].x+a[1].x)/2-r.left,(a[0].y+a[1].y)/2-r.top);}pd=d;}});
const up=e=>{const had=P.delete(e.pointerId);if(!P.size)stage.classList.remove('drag');if(had&&e.type==='pointerup'&&moved<6&&dt===stage&&P.size===0)dlg.close();};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('dblclick',e=>{if(img.hidden||e.target.closest('button'))return;const r=stage.getBoundingClientRect();if(S>minS()*1.01)toFit();else zoomAt(clamp(Math.max(1,minS()*2.5),minS(),maxS())/S,e.clientX-r.left,e.clientY-r.top);});
dlg.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;let h=true;const k=e.key;
if(k==='+'||k==='='||k==='Add')zoomAt(1.25);else if(k==='-'||k==='_'||k==='Subtract')zoomAt(1/1.25);else if(k==='0')toFit();else if(k==='1')zoomAt(clamp(1,minS(),maxS())/S);
else if(e.code==='KeyR'){if(!img.hidden){ROT=(ROT+90)%360;toFit();}}else if(k==='ArrowLeft'&&items.length>1)show(idx-1);else if(k==='ArrowRight'&&items.length>1)show(idx+1);
else if(k==='ArrowUp'||k==='ArrowDown'||k==='PageUp'||k==='PageDown'){h=false;}else h=false;
if(h){e.preventDefault();e.stopPropagation();}else if(k!=='Escape')e.stopPropagation();});
dlg.addEventListener('close',()=>{clearView();items=[];try{if(prevFocus&&document.contains(prevFocus))prevFocus.focus();}catch(_){}});
window.addEventListener('resize',()=>{if(!dlg.open||img.hidden)return;if(fitMode)toFit();else{S=clamp(S,minS(),maxS());apply();}});}
return function(list,i){if(!list||!list.length)return;if(!dlg)build();items=list.slice();prevFocus=document.activeElement;if(!dlg.open)dlg.showModal();show(i||0);};}
window.__mkViewer=__mkViewer;window.openViewer=__mkViewer();
