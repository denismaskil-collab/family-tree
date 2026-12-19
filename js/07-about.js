/* ===== О программе ===== */
$('#bAbout').onclick=async()=>{$('#aUpdMsg').textContent='';$('#aVer').textContent=APP_VERSION;$('#aDate').textContent=APP_DATE;
const ph=[...people.values()].filter(p=>p.photo).length,docs=[...people.values()].reduce((s,p)=>s+(p.gallery||[]).length,0);
let s=`Людей: ${people.size} · Связей: ${rels.length} · Фото: ${ph} · Документов: ${docs}`;
try{const est=await navigator.storage.estimate();s+=`<br>Занято в браузере: ${(est.usage/1048576).toFixed(1)} МБ`;s+=(await navigator.storage.persisted())?' · постоянное хранение включено':' · постоянное хранение не подтверждено — делайте «Записать» регулярно';}catch(e){}
$('#aStats').innerHTML=s;$('#adlg').showModal();};

/* ===== Старт ===== */
window.afterInit=async function(){UNDO.reset();updUndo();updMiniBtn();updAutoBtn();updBk();
if(people.size===0&&window.showDirectoryPicker){try{const h=await tx('meta','readonly',s=>s.get('dir'));if(h)toast('База пуста. Если есть копия: Настройки → «Восстановить из копии».',9000);}catch(e){}}
if(/^https?:/.test(location.protocol)){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.appendChild(l);if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});}};
window.addEventListener('resize',updMiniBtn);

/* ===== Родство между двумя выделенными карточками ===== */
function openPair(ids){const[a,b]=ids,A=people.get(a),B=people.get(b);if(!A||!B)return;const d=$('#mdlg'),sel_=$('#mKind');
const nA='«'+fullName(A)+'»',nB='«'+fullName(B)+'»';$('#mNames').textContent=fullName(A)+'  ⟷  '+fullName(B);
$('#mCur').textContent='Сейчас для '+nA+' '+nB+' — '+kinship(a,b);$('#mErr').textContent='';
const opts=[['parentAB',nA+' — родитель для '+nB],['childAB',nA+' — ребёнок для '+nB],['spouse',nA+' и '+nB+' — супруги / партнёры']];
if(rels.some(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a)))opts.push(['none','Удалить прямую связь между ними']);
sel_.innerHTML='';for(const[v,t]of opts){const o=document.createElement('option');o.value=v;o.textContent=t;sel_.appendChild(o);}
const ya=+(A.birth||'').slice(0,4),yb=+(B.birth||'').slice(0,4);sel_.value=(ya&&yb&&ya>yb)?'childAB':'parentAB';
$('#mOk').onclick=e=>{const k=sel_.value,bad=(k==='parentAB'&&ancDist(a).has(b))||(k==='childAB'&&ancDist(b).has(a));if(bad){e.preventDefault();$('#mErr').textContent='Так нельзя: получится, что человек — собственный предок.';}};
d.returnValue='';d.onclose=async()=>{if(d.returnValue!=='ok')return;const k=sel_.value;UNDO.push();
if(k==='parentAB')await addRel(a,b,'parent');else if(k==='childAB')await addRel(b,a,'parent');
else if(k==='spouse'){await addRel(a,b,'spouse');const r=spouseRel(a,b);if(r)await editSpouseRel(r);}
else if(k==='none'){for(const r of rels.filter(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a)))await delRel(r);}
$('#act').dataset.sel='';draw();toast('Связь обновлена. «Авто-раскладка» в настройках расставит карточки по поколениям.',4500);};d.showModal();}

/* ===== Проверка обновлений ===== */
const UPD_URL='https://denismaskil-collab.github.io/family-tree/';
function cmpV(a,b){const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const t=(x[i]||0)-(y[i]||0);if(t)return t;}return 0;}
async function applyUpdate(){try{if('serviceWorker'in navigator)for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();if(window.caches)for(const k of await caches.keys())await caches.delete(k);await fetch(location.href,{cache:'reload'});}catch(e){}location.reload();}
async function checkUpdate(){const btn=$('#aUpd'),msg=$('#aUpdMsg'),web=/^https?:/.test(location.protocol);btn.disabled=true;msg.style.color='';msg.textContent='Проверяю…';
try{const r=await fetch((web?'':UPD_URL)+'version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);const v=await r.json();msg.textContent='';
if(cmpV(v.version,APP_VERSION)>0){const t=document.createElement('span');t.textContent='Доступна версия '+v.version+(v.date?' от '+v.date:'')+'. ';msg.appendChild(t);
if(v.notes){const n=document.createElement('div');n.textContent=v.notes;n.style.cssText='opacity:.8;margin-top:4px';msg.appendChild(n);}
if(web){const b=document.createElement('button');b.type='button';b.textContent='Обновить сейчас';b.style.cssText='padding:4px 10px;margin-top:4px;border:1px solid #8886;border-radius:5px;background:none;color:inherit;cursor:pointer';b.onclick=applyUpdate;msg.appendChild(b);}
else{const a=document.createElement('a');a.href=UPD_URL;a.target='_blank';a.rel='noopener';a.textContent='Открыть на сайте';msg.appendChild(a);const t2=document.createElement('div');t2.style.cssText='opacity:.8;margin-top:4px';t2.textContent='Данные древа в этом файле перенесите через «Экспорт» и «Импорт».';msg.appendChild(t2);}}
else{msg.style.color='#2a7';msg.textContent='Установлена последняя версия ('+APP_VERSION+').';}}
catch(e){msg.style.color='#d33';msg.textContent='Не удалось проверить (нет интернета или на сайте нет файла version.json).';}
btn.disabled=false;}
$('#aUpd').onclick=checkUpdate;
