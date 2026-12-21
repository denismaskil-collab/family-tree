/* ===== v4.5: новая копия в папке и возврат ветки ===== */
(function(){
const V3=window.__v3,V4=window.__v4;if(!V3||!V4)return;
const {esc,ov,closeOv,mkDlg,fmtDT,metaGet,metaSet,getDirL,trkStr,relKey}=V4;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pad=n=>String(n).padStart(2,'0');
const hash=s=>{let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(36);};
const uidOf=p=>p.uid||('L'+p.id);
function sigOf(ps,rs){const by=new Map(ps.map(p=>[p.id,p]));
const a=ps.map(p=>uidOf(p)+'|'+trkStr(p)+'|'+(p.photo||'').length+'|'+(p.gallery||[]).length).sort();
const b=rs.map(r=>{const A=by.get(r.a),B=by.get(r.b);if(!A||!B)return'';return relKey(uidOf(A),uidOf(B),r.kind)+'|'+(r.status||'')+'|'+(r.start||'')+'|'+(r.end||'');}).filter(Boolean).sort();
return hash(a.join('\n')+'\u0001'+b.join('\n'));}
const updsOf=ps=>{const o={};for(const p of ps)o[uidOf(p)]=p.upd||0;return o;};
const localSig=()=>sigOf([...people.values()],rels);
function minMap(R){const by=new Map([...people.values()].map(p=>[uidOf(p),p])),o={};for(const r of R.people){const u=uidOf(r),l=by.get(u);o[u]=l?Math.min(l.upd||0,r.upd||0):0;}return o;}
const stampName=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'_'+pad(d.getHours())+'-'+pad(d.getMinutes())+'-'+pad(d.getSeconds());};
const FB=dir=>'fbase:'+((dir&&dir.name)||'');
const getBase=async dir=>(await metaGet(FB(dir)))||null;
const setBase=(dir,rec)=>metaSet(FB(dir),rec);
const skipKey=()=>'ftSkip:'+curDb();
const skipped=st=>{try{return(JSON.parse(sessionStorage.getItem(skipKey())||'[]')).includes(st);}catch(e){return false;}};
const markSkip=st=>{try{const a=JSON.parse(sessionStorage.getItem(skipKey())||'[]');a.push(st);sessionStorage.setItem(skipKey(),JSON.stringify(a));}catch(e){}};

async function archive(dir,sub,name,text,keep){const d=await dir.getDirectoryHandle(sub,{create:true});await writeVerified(d,name,new TextEncoder().encode(text));
const names=[];for await(const[n]of d.entries())if(/\.json$/.test(n))names.push(n);names.sort();
for(const n of names.slice(0,Math.max(0,names.length-(keep||15))))try{await d.removeEntry(n);}catch(e){}}

async function inspect(dir,force){let fh;try{fh=await dir.getFileHandle('family_tree_backup.json');}catch(e){return null;}
const f=await fh.getFile(),base=await getBase(dir);
if(!force&&base&&base.lm===f.lastModified&&base.size===f.size)return null;
const text=await f.text();let R;try{R=JSON.parse(text);if(!Array.isArray(R.people)||!Array.isArray(R.rels))return null;}catch(e){return null;}
const stamp=R.savedAt||f.lastModified,sigL=localSig(),sigR=sigOf(R.people,R.rels);
const rec={stamp,sig:sigR,upds:updsOf(R.people),lm:f.lastModified,size:f.size};
if(sigL===sigR||(base&&base.stamp===stamp&&base.sig===sigR)){await setBase(dir,rec);return null;}
const baseMap=base&&base.upds?base.upds:minMap(R),old=V4.SYNC;let plan;V4.setSync(baseMap);try{plan=V3.planMerge(R);}finally{V4.setSync(old);}
const news=plan.add.length+plan.take.length+plan.conf.length+plan.del.length+plan.relAdd.length+plan.relDel.length;
if(!news){await setBase(dir,rec);return null;}
const rbyU=new Set(R.people.map(uidOf)),rtomb=new Set((R.tomb||[]).map(x=>x.k));
const localOnly=[...people.values()].filter(p=>!rbyU.has(uidOf(p))&&!rtomb.has('p:'+uidOf(p))).length;
const localAhead=base?sigL!==base.sig:(plan.keep>0||plan.conf.length>0||localOnly>0);
return{R,text,stamp,plan,baseMap,hasBase:!!base,sigR,rec,localAhead,by:R.savedBy||null,count:R.people.length};}

function offer(info,dir){if(V4.ovOpen||V4.RO)return false;
const when=fmtDT(info.stamp),who=info.by&&info.by.name?'«'+esc(info.by.name)+'»':'другом устройстве',p=info.plan,parts=[];
if(p.add.length)parts.push('новых людей: '+p.add.length);if(p.take.length)parts.push('обновлённых карточек: '+p.take.length);if(p.conf.length)parts.push('спорных карточек: '+p.conf.length);
if(p.del.length)parts.push('удалённых людей: '+p.del.length);if(p.relAdd.length||p.relDel.length)parts.push('связей: +'+p.relAdd.length+' / −'+p.relDel.length);
let text='В папке «'+esc(dir.name)+'» лежит <b>более новая копия</b> древа: сохранена '+when+' на '+who+' (людей в ней: '+info.count+', у вас сейчас: '+people.size+').<br><br>Что в ней нового для вас: '+parts.join(', ')+'.<br><br>';
text+=info.localAhead?'Здесь тоже есть изменения, которых в копии нет. <b>«Объединить»</b> сохранит и ваши правки, и чужие, а спорные карточки покажет для выбора. <b>«Загрузить копию»</b> заменит ваши данные копией (ваши правки останутся только в запасном файле в папке my_copies).':'Ваших изменений с прошлой синхронизации здесь нет, поэтому копию можно просто загрузить. <b>«Объединить»</b> тоже безопасно.';
if(!info.hasBase)text+='<br><br>Это первая проверка на этом устройстве: что новее, определено по датам правок карточек.';
const load={t:'Загрузить копию',f:()=>doLoad(info,dir)},merge={t:'Объединить',f:()=>doMerge(info,dir)},skip={t:'Пропустить',f:()=>{markSkip(info.stamp);closeOv();toast('Копия не загружена. Загрузить позже: «Файл → Импорт и копии → Объединить с… → Копия в папке». Следующая запись в папку не потеряет её: она будет сохранена в папке unseen_copies.',9000);}};
const order=info.localAhead?[merge,load,skip]:[load,merge,skip];
ov('fresh45','Копия в папке новее',text,order.map((b,i)=>[b.t,b.f,i>0]));return true;}

async function doLoad(info,dir){closeOv();
if(info.localAhead)try{await archive(dir,'my_copies','my_before_load_'+stampName(Date.now())+'.json',JSON.stringify(buildData()),10);}catch(e){toast('Не удалось сохранить запасную копию ваших данных: '+e.message,6000);return;}
const oc=window.confirm;window.confirm=()=>true;try{await importJsonText(info.text,'из папки «'+dir.name+'»');}finally{window.confirm=oc;}
if(localSig()===info.sigR)await setBase(dir,info.rec);}

function doMerge(info,dir){closeOv();const old=V4.SYNC,tmp=info.baseMap;V4.setSync(tmp);
V3.openMerge(info.R,'из папки «'+dir.name+'»');const d=document.getElementById('mgdlg');
const done=async()=>{if(V4.SYNC===tmp){V4.setSync(old);markSkip(info.stamp);}else await setBase(dir,info.rec);};
if(d)d.addEventListener('close',done);else done();}

let busy=false,startPending=true,bgSeen=0;
async function check(mode){if(busy)return;busy=true;
try{if(V4.RO){if(mode==='manual')toast('Режим просмотра: сначала возьмите управление',3500);return;}
if(mode!=='manual'&&V4.lockOn()&&!V4.mine)return;
const dir=await getDirL();if(!dir){if(mode==='manual')toast('Папка копий не выбрана: нажмите «Записать» и выберите папку',4500);return;}
let perm='denied';try{perm=await dir.queryPermission({mode:'readwrite'});}catch(e){}
if(perm!=='granted'){if(mode==='manual'){try{perm=await dir.requestPermission({mode:'readwrite'});}catch(e){}}if(perm!=='granted'){if(mode==='manual')toast('Нет доступа к папке',3500);return;}}
const info=await inspect(dir,mode==='manual');
if(mode!=='bg')startPending=false;
if(!info){if(mode==='manual')toast('В папке нет копии новее ваших данных',3500);return;}
if(mode==='bg'){if(bgSeen!==info.stamp&&!skipped(info.stamp)){bgSeen=info.stamp;toast('В папке появилась более новая копия. «Файл → Импорт и копии → Объединить с… → Копия в папке».',9000);updBk('● в папке новая копия');}return;}
if(mode==='start'&&skipped(info.stamp))return;
if(!offer(info,dir)&&mode==='manual')toast('Закройте открытое окно и повторите',3500);}
catch(e){if(mode==='manual')toast('Не удалось проверить папку: '+e.message,5000);}
finally{busy=false;}}

const _bd=buildData;buildData=function(){const d=_bd.apply(this,arguments);if(window.__bkMeta){d.savedAt=window.__bkMeta.t;d.savedBy=window.__bkMeta.by;}return d;};
const _doB=doBackup;
doBackup=async function(dir,opts){opts=opts||{};let info=null,arch=false;try{info=await inspect(dir);}catch(e){}
if(info){if(opts.silent&&!skipped(info.stamp)){if(!V4.ovOpen&&!V4.RO)offer(info,dir);updBk('● в папке более новая копия');return null;}
try{await archive(dir,'unseen_copies','copy_'+stampName(info.stamp)+'.json',info.text,15);arch=info;}catch(e){}}
const meta={t:Date.now(),by:{dev:V4.devId(),name:V4.devName()}},sig=localSig(),upds=updsOf([...people.values()]);
let pr;window.__bkMeta=meta;try{pr=_doB.call(this,dir,opts);}finally{window.__bkMeta=null;}
const r=await pr;
try{const f=await(await dir.getFileHandle('family_tree_backup.json')).getFile();await setBase(dir,{stamp:meta.t,sig,upds,lm:f.lastModified,size:f.size});}catch(e){}
if(arch)setTimeout(()=>toast('Записано. В папке перед этим лежала копия от '+fmtDT(arch.stamp)+', которую вы не загружали: она сохранена в папке unseen_copies.',10000),400);
return r;};
const _ij=importJsonText;importJsonText=async function(text,label){const r=await _ij.apply(this,arguments);
if(/^из папки/.test(label||'')){try{const dir=await getDirL(),R=JSON.parse(text);if(dir&&localSig()===sigOf(R.people,R.rels)){const fh=await dir.getFileHandle('family_tree_backup.json'),f=await fh.getFile();await setBase(dir,{stamp:R.savedAt||f.lastModified,sig:localSig(),upds:updsOf(R.people),lm:f.lastModified,size:f.size});}}catch(e){}}return r;};
const _ai=window.afterInit;window.afterInit=async function(){if(_ai)await _ai.apply(this,arguments);
setTimeout(()=>check('start'),1800);setInterval(()=>{if(document.hidden)return;check(startPending?'start':'bg');},20000);
const pr=localStorage.getItem('pendingReturn');if(pr){localStorage.removeItem('pendingReturn');let o=null;try{o=JSON.parse(pr);}catch(e){}if(o)setTimeout(()=>runReturn(o),2200);}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check(startPending?'start':'bg');});

/* ----- возврат вынесенной ветки ----- */
function rawOpen(name){return new Promise((res,rej)=>{const r=indexedDB.open(name);r.onsuccess=()=>{const d=r.result;if(!d.objectStoreNames.contains('persons')||!d.objectStoreNames.contains('meta')){d.close();rej(new Error('древо не найдено'));}else res(d);};r.onerror=()=>rej(r.error);});}
const rq=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
async function readTree(name){const d=await rawOpen(name);try{const t=d.transaction(['persons','rels','meta'],'readonly'),m=t.objectStore('meta');
const[people_,rels_,tomb,syncBase,origin]=await Promise.all([rq(t.objectStore('persons').getAll()),rq(t.objectStore('rels').getAll()),rq(m.get('tomb')),rq(m.get('syncBase')),rq(m.get('origin'))]);
return{people:people_,rels:rels_,tomb,syncBase,origin};}finally{d.close();}}
async function writeBranchBase(name,base,origin){const d=await rawOpen(name);try{const t=d.transaction(['meta'],'readwrite'),m=t.objectStore('meta');m.put(base,'syncBase');m.put(origin,'origin');await new Promise((res,rej)=>{t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});}finally{d.close();}}
const thisName=()=>((trList().find(x=>x.db===curDb())||{}).name)||'Основное древо';
async function runReturn(o){for(let i=0;i<40&&V4.ovOpen;i++)await sleep(500);
if(V4.RO){toast('Древо открыто только для просмотра: возврат ветки не выполнен. Возьмите управление и повторите из ветки.',9000);return;}
let br;try{br=await readTree(o.from);}catch(e){toast('Не удалось прочитать ветку: '+e.message,7000);return;}
if(!br.people.length){toast('В ветке нет людей',4000);return;}
relatedMerge({kind:'tree',db:o.from,br,name:o.name,R:{people:br.people,rels:br.rels,tomb:Array.isArray(br.tomb)?br.tomb:[]},label:'ветки «'+o.name+'»'});}
async function startReturn(){if(V4.RO){toast('Режим просмотра: изменения отключены',3500);return;}
const trees=trList().filter(t=>t.db!==curDb());if(!trees.length){toast('Других деревьев нет. Сначала вынесите ветку: выделите ветку и нажмите «В новое древо…».',7000);return;}
const origin=await metaGet('origin');if(origin)trees.sort((a,b)=>(b.db===origin.db)-(a.db===origin.db));
const d=mkDlg('rbdlg','Вернуть ветку в другое древо',560),B=d.querySelector('.v27b');
B.innerHTML='<p class="v27n">Правки этой ветки (новые люди, изменённые карточки, связи, удаления) будут показаны в выбранном древе в окне слияния. Ничего не изменится, пока вы не нажмёте «Применить слияние», а после этого слияние можно отменить кнопкой ↶. Сама ветка останется как есть.</p>';
for(const t of trees){const b=document.createElement('button');b.type='button';b.className='v27btn';b.style.cssText='display:block;margin:6px 0';b.textContent='В древо «'+t.name+'»'+(origin&&origin.db===t.db?' (откуда вынесена ветка)':'');
b.onclick=()=>{d.close();sendTo(t);};B.appendChild(b);}}
/* ----- добавить отдельное (чужое) дерево ----- */
function foreignize(R){const used=new Set(),mk=()=>{let u;do{u='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}while(used.has(u));used.add(u);return u;};
const ps=R.people.map(p=>({...p,uid:mk()}));
const lx=[...people.values()].filter(p=>p.x!=null).map(p=>p.x),rx=ps.filter(p=>p.x!=null).map(p=>p.x);
if(lx.length&&rx.length){const dx=Math.max(...lx)+CW+GX*3-Math.min(...rx);ps.forEach(p=>{if(p.x!=null)p.x+=dx;});}
return{people:ps,rels:R.rels||[],tomb:[],dupIgnore:[]};}
function addTreeFromData(R,label){if(V4.RO){toast('Режим просмотра: изменения отключены',3500);return;}
if(!R||!Array.isArray(R.people)||!R.people.length||!Array.isArray(R.rels)){toast('В этом дереве нет людей или файл не читается',5000);return;}
const F=foreignize(R),old=V4.SYNC,empty={},before=people.size;V4.setSync(empty);
V3.openMerge(F,'отдельного дерева '+label);const d=document.getElementById('mgdlg');
const done=async()=>{if(V4.SYNC===empty){V4.setSync(old);return;}
const ns={...old};for(const p of people.values())if(!(p.uid in ns))ns[p.uid]=p.upd||0;V4.setSync(ns);await metaSet('syncBase',ns);
const n=people.size-before;toast('Добавлено людей: '+n+'. Они стоят отдельной группой справа. Одних и тех же людей объедините через «Инструменты → Проверка и анализ → Поиск дубликатов». Отменить: ↶.',12000);};
if(d)d.addEventListener('close',done);else done();}

/* ----- мастер «Объединить с…» ----- */
const sameName=(a,b)=>{const n=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();return n(a.last)===n(b.last)&&n(a.first)===n(b.first);};
function analyze(R){const by=new Map([...people.values()].map(p=>[uidOf(p),p])),n=R.people.length;let common=0,same=0;
for(const r of R.people){const l=by.get(uidOf(r));if(!l)continue;common++;if(sameName(l,r)||!(l.first||l.last)||!(r.first||r.last))same++;}
if(!common)return{mode:'new',why:'Общих людей (по номерам) нет: похоже, это другое, независимое дерево.'};
if(same/common>=0.6)return{mode:'uid',why:'Общих людей: '+common+' из '+n+', имена у '+same+' совпадают. Похоже, это то же дерево или его копия.'};
return{mode:'new',why:'Номера совпали у '+common+' человек, но имена различаются у '+(common-same)+': скорее всего, это разные деревья (так бывает у деревьев из старых версий).'};}
function mergedBase(R){const old=V4.SYNC||{},by=new Map([...people.values()].map(p=>[uidOf(p),p])),o={};
for(const r of R.people){const u=uidOf(r);if(u in old)o[u]=old[u];else{const l=by.get(u);o[u]=l?Math.min(l.upd||0,r.upd||0):0;}}return o;}
async function updateBranchBase(db,br){const bm={},by=new Map([...people.values()].map(p=>[uidOf(p),p]));
for(const r of br.people){const u=uidOf(r),l=by.get(u);bm[u]=l?(l.upd||0):(r.upd||0);}
try{await writeBranchBase(db,bm,{db:curDb(),name:thisName(),t:Date.now()});}catch(e){}}
function relatedMerge(src){if(V4.RO){toast('Режим просмотра: изменения отключены',3500);return;}
const R=src.R,old=V4.SYNC,br=src.br,sameOrigin=!!(src.kind==='tree'&&br&&br.origin&&br.origin.db===curDb()&&br.syncBase);
const base=sameOrigin?br.syncBase:mergedBase(R);V4.setSync(base);
V3.openMerge(R,src.label);const d=document.getElementById('mgdlg');
const done=async()=>{if(V4.SYNC===base){V4.setSync(old);toast('Слияние отменено: в этом древе ничего не изменилось.',5000);return;}
if(src.kind==='tree'&&br&&(!br.origin||br.origin.db===curDb()))await updateBranchBase(src.db,br);
toast(sameOrigin?'Ветка «'+src.name+'» возвращена в древо «'+thisName()+'». Ветка осталась как есть; при следующем возврате будут показаны только новые правки. Отменить: ↶.':'Слияние выполнено. Отменить: ↶.',9000);};
if(d)d.addEventListener('close',done);else done();}
async function loadTreeSrc(t){const br=await readTree(t.db);return{kind:'tree',db:t.db,br,name:t.name,R:{people:br.people,rels:br.rels,tomb:Array.isArray(br.tomb)?br.tomb:[]},label:'дерева «'+t.name+'»'};}
async function sendTo(t){if(!await askBox('Открыть древо «'+t.name+'» и показать слияние с веткой «'+thisName()+'»?',{ok:'Открыть'}))return;
localStorage.setItem('pendingReturn',JSON.stringify({from:curDb(),name:thisName(),t:Date.now()}));localStorage.setItem('curDb',t.db);location.reload();}
function stage2(src){const R=src.R;if(!R||!Array.isArray(R.people)||!R.people.length||!Array.isArray(R.rels)){toast('В источнике нет людей или он не читается',5000);return;}
const a=analyze(R);let mode=a.mode;const d=mkDlg('mgw46b','Как объединить',620),B=d.querySelector('.v27b');
B.innerHTML='<p class="v27n">Источник: <b>'+esc(src.label)+'</b>. Людей в нём: '+R.people.length+', у вас сейчас: '+people.size+'.</p><p class="v27n">'+esc(a.why)+' Режим определён автоматически, его можно переключить.</p>';
const opts=[['uid','Это то же дерево или его копия: сопоставить людей по номерам и объединить. Ваши правки сохраняются, новые люди добавляются, спорные карточки вы выберете сами.'],['new','Это другое дерево: добавить всех как новых отдельной группой справа. Ничего не сопоставляется; повторяющихся людей потом найдёт «Поиск дубликатов».']];
for(const[v,t]of opts){const lb=document.createElement('label');lb.style.cssText='display:flex;gap:8px;margin:8px 0;cursor:pointer;align-items:flex-start';const rd=document.createElement('input');rd.type='radio';rd.name='mgw46m';rd.checked=mode===v;rd.onchange=()=>{mode=v;};lb.append(rd,document.createTextNode(t));B.appendChild(lb);}
const ft=d.querySelector('.ft'),ok=document.createElement('button');ok.type='button';ok.textContent='Показать план';
ok.onclick=()=>{d.close();if(mode==='uid')relatedMerge(src);else addTreeFromData(R,src.label);};ft.prepend(ok);}
async function wizard(pre){if(V4.RO){toast('Режим просмотра: изменения отключены',3500);return;}
if(pre&&pre.tree){const t=trList().find(x=>x.db===pre.tree);if(!t)return;try{stage2(await loadTreeSrc(t));}catch(e){toast('Не удалось прочитать дерево: '+e.message,6000);}return;}
const d=mkDlg('mgw46','Объединить с…',600),B=d.querySelector('.v27b');
B.innerHTML='<p class="v27n">Выберите, откуда взять людей. Программа сама определит, это копия вашего дерева (людей сопоставят по номерам) или другое дерево (всех добавят как новых); результат можно переключить. Ничего не применится, пока вы не подтвердите план, а после применения можно отменить кнопкой ↶. Чтобы <b>заменить</b> всё дерево, используйте «Из файла» или «Восстановить из копии».</p>';
const mkb=(t,fn)=>{const b=document.createElement('button');b.type='button';b.className='v27btn';b.style.cssText='display:block;margin:6px 0;text-align:left';b.textContent=t;b.onclick=fn;B.appendChild(b);};
const origin=await metaGet('origin'),others=trList().filter(x=>x.db!==curDb()),ot=origin&&others.find(x=>x.db===origin.db);
if(ot)mkb('Вернуть эту ветку в древо «'+ot.name+'» (откуда она вынесена)',()=>{d.close();sendTo(ot);});
if(window.showDirectoryPicker)mkb('Копия в папке записи (проверить, нет ли новее)',()=>{d.close();check('manual');});
mkb('Файл JSON (полная копия)…',()=>{d.close();const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;let R;try{R=JSON.parse(await f.text());}catch(e){toast('Не удалось прочитать файл. Зашифрованную копию сначала откройте через «Файл → Импорт и копии → Из файла» в отдельном дереве.',8000);return;}stage2({kind:'file',R,label:'из файла «'+f.name+'»'});};i.click();});
for(const t of others)mkb('Дерево «'+t.name+'» из списка «Несколько древ…»'+(ot&&ot.db===t.db?' (откуда вынесена эта ветка)':''),async()=>{d.close();try{stage2(await loadTreeSrc(t));}catch(e){toast('Не удалось прочитать дерево: '+e.message,6000);}});}
const mb=document.getElementById('bMerge46');if(mb)mb.onclick=()=>wizard();
['bMerge27','bAddTree45'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove();});
if(typeof renderTrees==='function'){const _rt=renderTrees;renderTrees=function(){_rt.apply(this,arguments);const rows=[...document.querySelectorAll('#trList .dup')],l=trList();
rows.forEach((row,i)=>{const t=l[i];if(!t||t.db===curDb())return;const b=document.createElement('button');b.type='button';b.textContent='Влить в текущее древо…';b.title='Объединить это древо с открытым сейчас';b.onclick=()=>{document.getElementById('trdlg').close();wizard({tree:t.db});};row.appendChild(b);});};}

window.__v45={wizard,analyze,relatedMerge,stage2,foreignize,addTreeFromData,sigOf,inspect,check,runReturn,startReturn,readTree};
})();
