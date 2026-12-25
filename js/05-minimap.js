/* ===== Мини-карта ===== */
const mini=document.createElement('canvas');mini.id='mini';document.body.appendChild(mini);const mctx=mini.getContext('2d');let miniT=null;
const miniOn=()=>localStorage.getItem('mini')==='on';
function drawMini(){drawBand();if(!miniOn()||innerWidth<=700){mini.style.display='none';return;}
const HM=window.__hidden?__hidden():null;const ps=[...people.values()].filter(p=>p.x!=null&&!(HM&&HM.has(p.id)));if(!ps.length){mini.style.display='none';return;}
mini.style.display='block';const W=200,H=130,d=devicePixelRatio||1;if(mini.width!==W*d){mini.width=W*d;mini.height=H*d;}
mctx.setTransform(d,0,0,d,0,0);mctx.clearRect(0,0,W,H);
let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const p of ps){if(p.x<x0)x0=p.x;if(p.y<y0)y0=p.y;if(p.x+CW>x1)x1=p.x+CW;if(p.y+CH>y1)y1=p.y+CH;}
const vx=-view.x/view.s,vy=-view.y/view.s,vw=cv.clientWidth/view.s,vh=cv.clientHeight/view.s;
x0=Math.min(x0,vx);y0=Math.min(y0,vy);x1=Math.max(x1,vx+vw);y1=Math.max(y1,vy+vh);
const m=6,k=Math.min((W-2*m)/(x1-x0),(H-2*m)/(y1-y0)),ox=(W-(x1-x0)*k)/2,oy=(H-(y1-y0)*k)/2;miniT={x0,y0,k,ox,oy};
for(const p of ps){mctx.fillStyle=p.gender==='М'?'#6a9fd8':p.gender==='Ж'?'#d87fa6':'#999';mctx.globalAlpha=(hl&&!hl.set.has(p.id))?.25:1;mctx.fillRect((p.x-x0)*k+ox,(p.y-y0)*k+oy,Math.max(2,CW*k),Math.max(2,CH*k));}
mctx.globalAlpha=1;mctx.strokeStyle='#d33';mctx.lineWidth=1.5;mctx.strokeRect((vx-x0)*k+ox,(vy-y0)*k+oy,vw*k,vh*k);}
function miniGo(e){if(!miniT)return;const r=mini.getBoundingClientRect(),wx=(e.clientX-r.left-miniT.ox)/miniT.k+miniT.x0,wy=(e.clientY-r.top-miniT.oy)/miniT.k+miniT.y0;view.x=cv.clientWidth/2-wx*view.s;view.y=cv.clientHeight/2-wy*view.s;draw();}
let miniDrag=false;mini.addEventListener('pointerdown',e=>{miniDrag=true;mini.setPointerCapture(e.pointerId);miniGo(e);});mini.addEventListener('pointermove',e=>{if(miniDrag)miniGo(e);});mini.addEventListener('pointerup',()=>miniDrag=false);
function updMiniBtn(){const on=miniOn();document.body.classList.toggle('mini',on&&innerWidth>700);$('#bMini span:last-child').textContent='Мини-карта: '+(on?'вкл':'выкл');}
$('#bMini').onclick=()=>{localStorage.setItem('mini',miniOn()?'off':'on');updMiniBtn();draw();};

/* ===== Фото и документы ===== */
let _gal=[];function galleryGet(){return _gal;}
const readDataUrl=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f);});
const shrinkData=(url,m)=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.85));};im.onerror=rej;im.src=url;});
async function openItem(it){const b=await(await fetch(it.data)).blob(),u=URL.createObjectURL(b);window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),120000);}
async function downloadItem(it){const b=await(await fetch(it.data)).blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=it.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
function galleryBind(data,api){_gal=(data.gallery||[]).map(x=>({...x}));const list=$('#galList'),msg=$('#galMsg');msg.textContent='';
const render=()=>{list.innerHTML='';_gal.forEach((it,i)=>{const row=document.createElement('div');row.className='g';const isImg=(it.mime||'').startsWith('image/');let th;
if(isImg){th=document.createElement('img');th.src=it.data;}else{th=document.createElement('div');th.className='doc';th.textContent=((it.name.split('.').pop())||'файл').slice(0,4).toUpperCase();}
const nm=document.createElement('span');nm.className='nm';nm.textContent=it.name;nm.title=it.name;row.append(th,nm);
const btn=(t,tt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.title=tt;b.onclick=fn;row.appendChild(b);};
if(isImg)btn('★','Сделать главным фото карточки',async()=>{api.setPhoto(await shrinkData(it.data,600));msg.style.color='#2a7';msg.textContent='Главное фото заменено';});
btn('↗','Открыть',()=>openItem(it));btn('↓','Скачать',()=>downloadItem(it));btn('✕','Убрать из карточки',()=>{_gal.splice(i,1);render();});list.appendChild(row);});};
render();$('#galAdd').onclick=()=>$('#galFile').click();
$('#galFile').onchange=async e=>{msg.style.color='#d33';msg.textContent='';
for(const f of e.target.files){if(f.size>8*1048576){msg.textContent='«'+f.name+'» больше 8 МБ — пропущен';continue;}
try{let data,mime=f.type||'application/octet-stream';if(mime.startsWith('image/')&&mime!=='image/svg+xml'&&mime!=='image/gif'){data=await resizeImage(f,1400);mime='image/jpeg';}else data=await readDataUrl(f);_gal.push({name:f.name,mime,size:f.size,data});}
catch(err){msg.textContent='Не удалось прочитать «'+f.name+'»';}}
e.target.value='';render();};}
function infoExtra(el,p,add){const g=p.gallery||[];
if(p.birthSrc){add('div','Источник рождения','k');add('div',p.birthSrc,'src');}
if(p.deathSrc){add('div','Источник смерти','k');add('div',p.deathSrc,'src');}
for(const r of rels)if(r.kind==='spouse'&&r.src&&(r.a===p.id||r.b===p.id)){const o=people.get(r.a===p.id?r.b:r.a);add('div','Источник брака','k');add('div',(o?fullName(o)+': ':'')+r.src,'src');}
if(p.sources){add('div','Источники','k');add('div',p.sources,'src');}
if(g.length){add('div','Фото и документы ('+g.length+')','k');const box=document.createElement('div');box.className='gal';
const vi=window.__viewItems?__viewItems(p):g,vo=it=>()=>window.openViewer?openViewer(vi,Math.max(0,vi.indexOf(it))):openItem(it);
for(const it of g)if((it.mime||'').startsWith('image/')){const im=document.createElement('img');im.src=it.data;im.title=it.name;im.onclick=vo(it);box.appendChild(im);}
if(box.children.length)el.appendChild(box);const ul=document.createElement('ul');
for(const it of g)if(!(it.mime||'').startsWith('image/')){const li=document.createElement('li');li.textContent=it.name;li.title='Открыть';li.onclick=vo(it);ul.appendChild(li);}
if(ul.children.length)el.appendChild(ul);}}

/* ===== Резервные копии ===== */
let autoOn=localStorage.getItem('autosave')!=='off',dirty=false,lastBackup=null,asTimer=null;
function updBk(msg){const e=$('#bk');if(!e)return;if(msg){e.textContent=msg;return;}if(!window.showDirectoryPicker){e.textContent='';return;}
e.textContent=dirty?'● не записано':(lastBackup?'✓ записано '+lastBackup.toTimeString().slice(0,5):'');e.style.color=dirty?'#f0b429':'';}
function updAutoBtn(){$('#bAuto span:last-child').textContent='Автозапись копий: '+(autoOn?'вкл':'выкл');}
function autoSaveSchedule(){dirty=true;updBk();if(!autoOn||!window.showDirectoryPicker)return;clearTimeout(asTimer);asTimer=setTimeout(autoSaveRun,60000);}
async function autoSaveRun(){if(!dirty||!autoOn)return;try{const h=await tx('meta','readonly',s=>s.get('dir'));if(!h)return;
if(await h.queryPermission({mode:'readwrite'})!=='granted'){updBk('● нажмите «Записать»');return;}
await doBackup(h,{silent:true});}catch(e){updBk('⚠ автозапись не удалась');}}
$('#bAuto').onclick=()=>{autoOn=!autoOn;localStorage.setItem('autosave',autoOn?'on':'off');updAutoBtn();toast(autoOn?'Автозапись включена: копия в папку через минуту после изменений (после первой ручной записи)':'Автозапись выключена',4500);if(autoOn&&dirty)autoSaveSchedule();};
const safeName=s=>s.replace(/[\\/:*?"<>|]/g,'_').slice(0,60);
const id4=p=>String(p.id).padStart(4,'0');
async function pruneBackups(dir,keep){const names=[];for await(const[n]of dir.entries())if(/^family_tree_backup_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}\.json$/.test(n))names.push(n);names.sort();
for(const n of names.slice(0,Math.max(0,names.length-keep)))try{await dir.removeEntry(n);}catch(e){}return Math.max(0,names.length-keep);}
async function doBackup(dir,{silent}){
const data=buildData(),bytes=new TextEncoder().encode(JSON.stringify(data)),withPhoto=data.people.filter(p=>p.photo),badPh=withPhoto.filter(p=>!/^data:image\//.test(p.photo)).length,galTotal=data.people.reduce((s,p)=>s+(p.gallery||[]).length,0);
await writeVerified(dir,'family_tree_backup.json',bytes);let stamp='',pruned=0;
if(!silent){const d=new Date(),pad=n=>String(n).padStart(2,'0');stamp=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}`;await writeVerified(dir,`family_tree_backup_${stamp}.json`,bytes);pruned=await pruneBackups(dir,20);}
if(!silent){const back=JSON.parse(await(await(await dir.getFileHandle('family_tree_backup.json')).getFile()).text());
const inPh=back.people.filter(p=>p.photo&&p.photo.length>100).length,inGal=back.people.reduce((s,p)=>s+(p.gallery||[]).length,0);
if(inPh!==withPhoto.length-badPh)throw new Error('в копии не хватает фото ('+inPh+' из '+withPhoto.length+')');
if(inGal!==galTotal)throw new Error('в копии не хватает файлов ('+inGal+' из '+galTotal+')');}
const seenK=curDb()+'|'+dir.name,seenAll=(window.__bkSeen=window.__bkSeen||{}),seen=seenAll[seenK]||(seenAll[seenK]=new Set());
const put=async(sub,name,url)=>{const key=sub+'/'+name+'|'+url.length;if(silent&&seen.has(key))return;const d=await dir.getDirectoryHandle(sub,{create:true}),blob=await(await fetch(url)).blob();let ok=false;try{ok=(await(await d.getFileHandle(name)).getFile()).size===blob.size;}catch(_){}if(!ok)await writeVerified(d,name,blob);seen.add(key);};
let nPh=0,nDoc=0;
for(const p of withPhoto){if(!/^data:image\//.test(p.photo))continue;await put('photos',id4(p)+'_'+safeName(fullName(p))+'.jpg',p.photo);nPh++;}
for(const p of data.people)for(let i=0;i<(p.gallery||[]).length;i++){const it=p.gallery[i];await put('documents',id4(p)+'_'+(i+1)+'_'+safeName(it.name),it.data);nDoc++;}
dirty=false;lastBackup=new Date();updBk();
return{n:data.people.length,nPh,nDoc,withPhoto:withPhoto.length,badPh,stamp,dirName:dir.name,pruned};}
async function saveBackup(e){
if(!window.showDirectoryPicker){exportData();toast('Этот браузер не умеет писать в папку — файл с данными, фото и документами скачан. Для записи в папку используйте Chrome или Edge.',6000);return;}
try{const dir=await getDirHandle(e&&e.shiftKey),r=await doBackup(dir,{silent:false});
toast(`Записано в «${r.dirName}»: ${r.n} чел., фото ${r.nPh} из ${r.withPhoto}, документов ${r.nDoc} — проверено. Файлы: family_tree_backup.json (+копия с датой), папки photos и documents.`+(r.badPh?` Повреждённых фото: ${r.badPh}.`:''),7000);}
catch(err){if(err.name==='AbortError')return;updBk('⚠ ошибка записи');toast('Не удалось записать: '+err.message+'. Если папка системная (Документы, Загрузки), создайте внутри неё подпапку.',8000);}}
async function restoreFromFolder(){if(!window.showDirectoryPicker){toast('Нужен Chrome или Edge. В других браузерах используйте «Импорт».',4000);return;}
try{const dir=await getDirHandle(false);let fh;try{fh=await dir.getFileHandle('family_tree_backup.json');}catch(_){const names=[];for await(const[n]of dir.entries())if(/^family_tree_backup_.*\.json$/.test(n))names.push(n);names.sort();if(!names.length){toast('В папке «'+dir.name+'» нет копий',4000);return;}fh=await dir.getFileHandle(names[names.length-1]);}
await importJsonText(await(await fh.getFile()).text(),'из папки «'+dir.name+'»');}catch(err){if(err.name!=='AbortError')toast('Не удалось восстановить: '+err.message,6000);}}
$('#bRestore').onclick=restoreFromFolder;

