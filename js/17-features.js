

/* ===== v2.7.0: большое обновление ===== */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lbl=p=>fullName(p)+(p.birth?' ('+p.birth.slice(0,4)+')':'');
const sortedPeople=()=>[...people.values()].sort((a,b)=>fullName(a).localeCompare(fullName(b),'ru'));
function mkDlg(id,title,w){const old=document.getElementById(id);if(old)old.remove();const d=document.createElement('dialog');d.id=id;
d.innerHTML='<form method="dialog" style="width:min('+w+'px,94vw)"><div class="v27h"><b style="font-size:17px">'+esc(title)+'</b><button value="cancel" class="v27x" title="Закрыть">✕</button></div><div class="v27b"></div><div class="ft"><button value="cancel">Закрыть</button></div></form>';
document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.showModal();return d;}
function pickFile(accept,cb){const i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=()=>{if(i.files[0])cb(i.files[0]);};i.click();}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000);}
function mkItem(id,ic,tx,ti){const b=document.createElement('button');b.id=id;b.title=ti||'';b.innerHTML='<span class="mi">'+ic+'</span><span>'+esc(tx)+'</span>';return b;}
function after(refId,btn,fn){const r=document.getElementById(refId);if(!r)return;r.after(btn);btn.onclick=fn;}
const dkey=d=>{const m=String(d||'').match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);return m?m[1]+'-'+(m[2]||'00')+'-'+(m[3]||'00'):null;};
const ageTxt=(b,d)=>{const a=ageYears(b,d);return a?(a.approx?'≈':'')+a.n+' '+yearsWord(a.n):'';};
const openTasksOf=p=>(p.tasks||[]).filter(t=>!t.done);

/* ---------- Задачи по поиску ---------- */
function allTasks(){const o=[];for(const p of people.values())for(const t of p.tasks||[])o.push({p,t});return o;}
function updTk(){const b=document.querySelector('#bTasks27 span:last-child');if(!b)return;const n=allTasks().filter(x=>!x.t.done).length;b.textContent='Задачи по поиску'+(n?' ('+n+')':'')+'…';}
function openTasks(pid){if(!people.size){toast('Сначала добавьте людей',2500);return;}
const d=mkDlg('tkdlg','Задачи по поиску',780),B=d.querySelector('.v27b');let flt='open';const ps=sortedPeople();
B.innerHTML='<p class="v27n">Пометки о том, что ещё нужно найти или выяснить: метрику, архивную справку, рассказ родственника.</p><div class="v27row"><select id="tkP" class="v27in" style="flex:1 1 200px">'+ps.map(p=>'<option value="'+p.id+'">'+esc(lbl(p))+'</option>').join('')+'</select><input id="tkT" class="v27in" style="flex:2 1 240px" placeholder="Что нужно найти или выяснить…"><input id="tkD" type="date" class="v27in" title="Срок (необязательно)"><button type="button" id="tkA" class="v27btn">Добавить</button></div><div class="v27row"><label><input type="radio" name="tkF" value="open" checked> Открытые</label><label><input type="radio" name="tkF" value="done"> Выполненные</label><label><input type="radio" name="tkF" value="all"> Все</label><span id="tkN" style="margin-left:auto;opacity:.7"></span></div><div id="tkL" style="max-height:46vh;overflow:auto"></div>';
if(pid&&people.has(pid))B.querySelector('#tkP').value=String(pid);
const L=B.querySelector('#tkL');
const render=()=>{let l=allTasks();const n=l.length,o=l.filter(x=>!x.t.done).length;B.querySelector('#tkN').textContent='Открытых: '+o+' из '+n;
l=l.filter(x=>flt==='all'||(flt==='open'?!x.t.done:x.t.done));l.sort((a,b)=>(a.t.done-b.t.done)||(a.t.due||'9999').localeCompare(b.t.due||'9999')||(a.t.created||0)-(b.t.created||0));
L.innerHTML='';if(!l.length){L.innerHTML='<p class="v27n">Задач нет.</p>';updTk();return;}
const tb=document.createElement('table');tb.className='v27t';const today=new Date().toISOString().slice(0,10);
for(const{p,t}of l){const tr=tb.insertRow();const c0=tr.insertCell();const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!t.done;cb.onchange=async()=>{t.done=cb.checked;t.doneAt=t.done?Date.now():0;await savePerson(p);render();};c0.appendChild(cb);c0.style.width='28px';
const c1=tr.insertCell();c1.textContent=t.text;if(t.done)c1.style.textDecoration='line-through',c1.style.opacity='.6';
const c2=tr.insertCell();const a=document.createElement('span');a.className='v27l';a.textContent=fullName(p);a.onclick=()=>{d.close();centerOn(p.id);};c2.appendChild(a);
const c3=tr.insertCell();c3.style.whiteSpace='nowrap';if(t.due){c3.textContent='до '+fmtDate(t.due);if(!t.done&&t.due<today)c3.style.color='#d9342b';}
const c4=tr.insertCell();const x=document.createElement('button');x.type='button';x.textContent='✕';x.title='Удалить задачу';x.className='v27del';x.onclick=async()=>{p.tasks=p.tasks.filter(z=>z!==t);await savePerson(p);render();};c4.appendChild(x);}
L.appendChild(tb);updTk();};
B.querySelectorAll('input[name=tkF]').forEach(r=>r.onchange=()=>{flt=r.value;render();});
const add=async()=>{const txt=B.querySelector('#tkT').value.trim();if(!txt){B.querySelector('#tkT').focus();return;}const p=people.get(+B.querySelector('#tkP').value);if(!p)return;
p.tasks=[...(p.tasks||[]),{id:Date.now()+Math.random(),text:txt,done:false,due:B.querySelector('#tkD').value||'',created:Date.now()}];await savePerson(p);B.querySelector('#tkT').value='';B.querySelector('#tkD').value='';render();};
B.querySelector('#tkA').onclick=add;B.querySelector('#tkT').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add();}};render();}
window.openTasks27=openTasks;

/* ---------- Поиск и фильтры ---------- */
function openFilters(pre){if(!people.size){toast('Древо пока пустое',2000);return;}
const d=mkDlg('fldlg','Поиск и фильтры',860),B=d.querySelector('.v27b');
const tags=[...new Set([...people.values()].flatMap(p=>p.tags||[]))].sort((a,b)=>a.localeCompare(b,'ru'));
B.innerHTML='<div class="v27grid"><label>Имя содержит<input id="flQ" class="v27in"></label><label>Место содержит<input id="flPl" class="v27in" placeholder="город, село, страна"></label><label>Год рождения от<input id="flY1" class="v27in" type="number" min="1" max="2100"></label><label>Год рождения до<input id="flY2" class="v27in" type="number" min="1" max="2100"></label><label>Пол<select id="flG" class="v27in"><option value="">любой</option><option>М</option><option>Ж</option></select></label><label>Статус<select id="flS" class="v27in"><option value="">любой</option><option value="alive">нет даты смерти</option><option value="dead">есть дата смерти</option></select></label><label>Метка<select id="flT" class="v27in"><option value="">любая</option>'+tags.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select></label></div><div class="v27row" style="margin-top:6px"><b>Показать только тех, у кого нет:</b><label><input type="checkbox" id="m_birth"> даты рождения</label><label><input type="checkbox" id="m_place"> места рождения</label><label><input type="checkbox" id="m_photo"> фото</label><label><input type="checkbox" id="m_src"> источников</label><label><input type="checkbox" id="m_par"> родителей в древе</label><label><input type="checkbox" id="m_task"> (есть открытые задачи)</label></div><div class="v27row"><span id="flN" style="font-weight:600"></span><span style="flex:1"></span><button type="button" id="flHl" class="v27btn">Подсветить на схеме</button><button type="button" id="flRs" class="v27btn v27sec">Сбросить</button></div><div id="flL" style="max-height:38vh;overflow:auto"></div>';
const g=id=>B.querySelector('#'+id);let cur=[];
const run=()=>{const q=norm(g('flQ').value),pl=norm(g('flPl').value),y1=+g('flY1').value||0,y2=+g('flY2').value||0,gen=g('flG').value,st=g('flS').value,tg=g('flT').value;
cur=sortedPeople().filter(p=>{if(q&&!norm(fullName(p)+' '+(p.maiden||'')+' '+altText(p)).includes(q))return false;
if(pl){const h=norm([p.place,p.deathPlace,p.burial,...(p.events||[]).map(e=>e.place)].filter(Boolean).map(plSrch).join(' '));if(!h.includes(pl))return false;}
const by=+((p.birth||'').slice(0,4))||0;if((y1||y2)&&!by)return false;if(y1&&by<y1)return false;if(y2&&by>y2)return false;
if(gen&&p.gender!==gen)return false;if(st==='alive'&&isDead(p))return false;if(st==='dead'&&!isDead(p))return false;if(tg&&!(p.tags||[]).includes(tg))return false;
if(g('m_birth').checked&&p.birth)return false;if(g('m_place').checked&&p.place)return false;if(g('m_photo').checked&&(p.photo||(p.gallery||[]).length))return false;
if(g('m_src').checked&&(p.birthSrc||p.deathSrc||p.sources))return false;if(g('m_par').checked&&parentsOf(p.id).length)return false;if(g('m_task').checked&&!openTasksOf(p).length)return false;return true;});
g('flN').textContent='Найдено: '+cur.length+' из '+people.size;const L=g('flL');L.innerHTML='';const tb=document.createElement('table');tb.className='v27t';
for(const p of cur.slice(0,300)){const tr=tb.insertRow();const c=tr.insertCell();const a=document.createElement('span');a.className='v27l';a.textContent=fullName(p);a.onclick=()=>{d.close();centerOn(p.id);};c.appendChild(a);
tr.insertCell().textContent=cardDates(p);tr.insertCell().textContent=[p.place,p.deathPlace].filter(Boolean).join(' → ');}
L.appendChild(tb);if(cur.length>300){const m=document.createElement('p');m.className='v27n';m.textContent='Показаны первые 300. Уточните условия или нажмите «Подсветить на схеме».';L.appendChild(m);}};
B.querySelectorAll('input,select').forEach(e=>{e.oninput=run;e.onchange=run;});
g('flRs').onclick=()=>{B.querySelectorAll('input[type=text],input[type=number],input:not([type])').forEach(i=>i.value='');B.querySelectorAll('select').forEach(s=>s.selectedIndex=0);B.querySelectorAll('input[type=checkbox]').forEach(c=>c.checked=false);run();};
g('flHl').onclick=()=>{if(!cur.length){toast('Никого не найдено',2000);return;}d.close();setHlSet('Фильтр',new Set(cur.map(p=>p.id)));};if(pre&&typeof pre==='object'){if(pre.pl)g('flPl').value=pre.pl;if(pre.q)g('flQ').value=pre.q;if(pre.tag)g('flT').value=pre.tag;}run();}

/* ---------- Хронология ---------- */
const HIST=[[1861,'Отмена крепостного права в России'],[1904,'Начало Русско-японской войны'],[1914,'Начало Первой мировой войны'],[1917,'Революции 1917 года'],[1918,'Начало Гражданской войны (1918–1922)'],[1922,'Образование СССР'],[1929,'Начало коллективизации'],[1932,'Голод 1932–1933 годов'],[1937,'Массовые репрессии (1937–1938)'],[1941,'Начало Великой Отечественной войны'],[1945,'Окончание Великой Отечественной войны'],[1953,'Смерть И. В. Сталина'],[1961,'Полёт Ю. А. Гагарина в космос'],[1986,'Авария на Чернобыльской АЭС'],[1991,'Распад СССР'],[1998,'Дефолт 1998 года'],[2020,'Начало пандемии COVID-19']];
function chronoRows(){const rows=[],push=(date,type,text,pid,age)=>{const k=dkey(date);if(k)rows.push({date,k,type,text,pid,age:age||''});};
for(const p of people.values()){const n=fullName(p);
push(p.birth,'b','Рождение'+qtag(p,'birth')+': '+n+(p.place?' ('+p.place+')':''),p.id);
push(p.death,'d','Смерть'+qtag(p,'death')+': '+n+(p.deathPlace?' ('+p.deathPlace+')':''),p.id,p.birth?'в возрасте '+ageTxt(p.birth,p.death):'');
for(const e of p.events||[])push(e.date,'e',(e.type||'Событие')+qtag(e,'date')+': '+n+(e.text?' — '+e.text:'')+(e.place?' ('+e.place+')':''),p.id,p.birth?ageTxt(p.birth,e.date):'');}
for(const r of rels){if(r.kind!=='spouse')continue;const a=people.get(r.a),b=people.get(r.b);if(!a||!b)continue;const nn=fullName(a)+' и '+fullName(b);
if(r.start)push(r.start,'m','Союз: '+nn,r.a);if(r.end&&r.status==='divorced')push(r.end,'m','Развод: '+nn,r.a);}
return rows;}
function openChrono(){if(!people.size){toast('Древо пока пустое',2000);return;}
const d=mkDlg('chdlg','Хронология семьи',900),B=d.querySelector('.v27b');
B.innerHTML='<div class="v27row"><label><input type="checkbox" id="cB" checked> рождения</label><label><input type="checkbox" id="cD" checked> смерти</label><label><input type="checkbox" id="cM" checked> союзы</label><label><input type="checkbox" id="cE" checked> события</label><label><input type="checkbox" id="cH" checked> история страны</label><span style="flex:1"></span><label>с <input id="cY1" type="number" class="v27in" style="width:84px"></label><label>по <input id="cY2" type="number" class="v27in" style="width:84px"></label></div><div class="v27row"><input id="cQ" class="v27in" style="flex:1" placeholder="Поиск по тексту или имени…"><span id="cN" style="opacity:.7"></span></div><div id="cL" style="max-height:56vh;overflow:auto"></div>';
const base=chronoRows(),ys=base.map(r=>+r.k.slice(0,4)),y0=Math.min(...ys),y9=Math.max(...ys);const g=id=>B.querySelector('#'+id);
if(isFinite(y0)){g('cY1').value=y0;g('cY2').value=y9;}
const run=()=>{const on={b:g('cB').checked,d:g('cD').checked,m:g('cM').checked,e:g('cE').checked},y1=+g('cY1').value||0,y2=+g('cY2').value||9999,q=norm(g('cQ').value);
let rows=base.filter(r=>on[r.type]&&+r.k.slice(0,4)>=y1&&+r.k.slice(0,4)<=y2&&(!q||norm(r.text).includes(q)));
if(g('cH').checked&&!q)for(const[y,t]of HIST)if(y>=Math.max(y1,isFinite(y0)?y0-1:0)&&y<=Math.min(y2,isFinite(y9)?y9:9999))rows.push({date:String(y),k:y+'-00-00',type:'h',text:t,pid:0,age:''});
rows.sort((a,b)=>a.k.localeCompare(b.k)||(a.type==='h')-(b.type==='h'));g('cN').textContent='Записей: '+rows.length;
const L=g('cL');L.innerHTML='';const tb=document.createElement('table');tb.className='v27t';const ic={b:'✶',d:'✝',m:'⚭',e:'●',h:'⌛'};let n=0;
for(const r of rows){if(n++>1500)break;const tr=tb.insertRow();if(r.type==='h')tr.style.cssText='opacity:.65;font-style:italic';tr.insertCell().textContent=fmtDate(r.date);tr.cells[0].style.whiteSpace='nowrap';tr.insertCell().textContent=ic[r.type];
const c=tr.insertCell();if(r.pid){const a=document.createElement('span');a.className='v27l';a.textContent=r.text;a.onclick=()=>{d.close();centerOn(r.pid);};c.appendChild(a);}else c.textContent=r.text;tr.insertCell().textContent=r.age;tr.cells[3].style.opacity='.7';}
L.appendChild(tb);};
B.querySelectorAll('input').forEach(e=>{e.oninput=run;e.onchange=run;});run();}

/* ---------- Сравнение с копией ---------- */
const CMPF=[['last','Фамилия'],['first','Имя'],['middle','Отчество'],['maiden','Девичья фамилия'],['gender','Пол'],['birth','Дата рождения'],['place','Место рождения'],['death','Дата смерти'],['deathPlace','Место смерти'],['burial','Захоронение'],['notes','Заметки'],['birthSrc','Источник рождения'],['deathSrc','Источник смерти'],['sources','Источники']];
function openCompare(){pickFile('.json,application/json',async f=>{let data;try{data=JSON.parse(await f.text());}catch(e){toast('Файл не похож на копию древа (JSON)',4000);return;}
if(!data||!Array.isArray(data.people)){toast('В файле нет данных древа. Зашифрованные копии сначала откройте через импорт.',5000);return;}
const key=p=>norm([p.last||p.maiden,p.first,p.middle].join(' '))+'|'+((p.birth||'').slice(0,4));const nk=p=>norm(fullName(p));
const cur=[...people.values()],old=data.people,map=new Map(),usedC=new Set();
for(const o of old){const c=people.get(o.id);if(c&&!usedC.has(c.id)&&(nk(c)===nk(o)||(c.birth&&c.birth===o.birth))){map.set(o.id,c.id);usedC.add(c.id);}}
for(const o of old){if(map.has(o.id))continue;const c=cur.find(c=>!usedC.has(c.id)&&key(c)===key(o));if(c){map.set(o.id,c.id);usedC.add(c.id);}}
const removed=old.filter(o=>!map.has(o.id)),added=cur.filter(c=>!usedC.has(c.id)),changed=[];
for(const o of old){const c=people.get(map.get(o.id));if(!c)continue;const diffs=[];for(const[k,t]of CMPF)if((o[k]||'')!==(c[k]||''))diffs.push(t+': «'+((k==='birth'||k==='death'?fmtDate(o[k]):o[k])||'—')+'» → «'+((k==='birth'||k==='death'?fmtDate(c[k]):c[k])||'—')+'»');
const J=x=>JSON.stringify(x||(Array.isArray(x)?[]:null));if(JSON.stringify(o.tags||[])!==JSON.stringify(c.tags||[]))diffs.push('Метки изменены');if(JSON.stringify(o.events||[])!==JSON.stringify(c.events||[]))diffs.push('События изменены ('+(o.events||[]).length+' → '+(c.events||[]).length+')');
if((o.gallery||[]).length!==(c.gallery||[]).length)diffs.push('Файлов: '+(o.gallery||[]).length+' → '+(c.gallery||[]).length);if(JSON.stringify(o.custom||{})!==JSON.stringify(c.custom||{}))diffs.push('Свои поля изменены');if(JSON.stringify(o.tasks||[])!==JSON.stringify(c.tasks||[]))diffs.push('Задачи изменены');
if(diffs.length)changed.push({c,diffs});}
const rk=(r,m)=>r.kind+':'+(r.kind==='spouse'?[m(r.a),m(r.b)].sort((x,y)=>x-y).join('-'):m(r.a)+'-'+m(r.b));
const oldR=new Map();for(const r of data.rels||[])if(map.has(r.a)&&map.has(r.b))oldR.set(rk(r,i=>map.get(i)),r);else if(!map.has(r.a)||!map.has(r.b)){}
const curR=new Map();for(const r of rels)if(usedC.has(r.a)&&usedC.has(r.b))curR.set(rk(r,i=>i),r);
const relTxt=r=>{const a=people.get(r.a),b=people.get(r.b);return(r.kind==='spouse'?'Союз: ':'Родитель → ребёнок: ')+(a?fullName(a):'?')+' — '+(b?fullName(b):'?');};
const relAdd=[...curR].filter(([k])=>!oldR.has(k)).map(([,r])=>relTxt(r)),relDel=[...oldR].filter(([k])=>!curR.has(k)).map(([k,r])=>{const a=people.get(map.get(r.a)),b=people.get(map.get(r.b));return(r.kind==='spouse'?'Союз: ':'Родитель → ребёнок: ')+fullName(a)+' — '+fullName(b);});
const d=mkDlg('cmdlg','Сравнение с копией',860),B=d.querySelector('.v27b');
const sec=(t,items,mk)=>{const h4=document.createElement('h4');h4.textContent=t+' ('+items.length+')';B.appendChild(h4);if(!items.length){const p=document.createElement('p');p.className='v27n';p.textContent='Нет';B.appendChild(p);return;}const ul=document.createElement('ul');ul.className='v27ul';for(const it of items.slice(0,200)){const li=document.createElement('li');mk(li,it);ul.appendChild(li);}if(items.length>200){const li=document.createElement('li');li.textContent='… и ещё '+(items.length-200);ul.appendChild(li);}B.appendChild(ul);};
const link=(li,p)=>{const a=document.createElement('span');a.className='v27l';a.textContent=fullName(p);a.onclick=()=>{d.close();centerOn(p.id);};li.appendChild(a);};
const hd=document.createElement('p');hd.innerHTML='Файл: <b>'+esc(f.name)+'</b> — людей '+old.length+', связей '+(data.rels||[]).length+'. Сейчас: людей '+cur.length+', связей '+rels.length+'.<br>Слева «было» (в файле), справа «стало» (в программе сейчас).';B.appendChild(hd);
sec('Добавлены после копии',added,link);sec('Удалены после копии',removed,(li,o)=>{li.textContent=fullName(o)+(o.birth?' ('+fdp(o,'birth')+')':'');});
sec('Изменены',changed,(li,x)=>{link(li,x.c);const s=document.createElement('div');s.className='v27n';s.textContent=x.diffs.join('; ');li.appendChild(s);});
sec('Новые связи',relAdd,(li,t)=>{li.textContent=t;});sec('Удалённые связи',relDel,(li,t)=>{li.textContent=t;});
const hl=document.createElement('button');hl.type='button';hl.className='v27btn';hl.textContent='Подсветить добавленных и изменённых';hl.onclick=()=>{const s=new Set([...added.map(p=>p.id),...changed.map(x=>x.c.id)]);if(!s.size){toast('Нет добавленных и изменённых',2000);return;}d.close();setHlSet('Изменения после копии',s);};B.appendChild(hl);});}

/* ---------- Таблица CSV ---------- */
const CSVH=['ID','Фамилия','Имя','Отчество','Девичья фамилия','Пол','Дата рождения','Место рождения','Дата смерти','Место смерти','Захоронение','Метки','Заметки','ID родителей','ID супругов'];
const csvCell=v=>{v=String(v==null?'':v);return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
function exportCsv(){if(!people.size){toast('Древо пока пустое',2000);return;}const L=[CSVH.join(';')];
for(const p of sortedPeople()){const par=parentsOf(p.id).join(' '),sp=spousesOf(p.id).join(' ');
L.push([p.id,p.last,p.first,p.middle,p.maiden,p.gender,fdp(p,'birth',true)||(p.birthUnk?'?':''),p.place,fdp(p,'death',true)||(p.deathUnk?'?':''),p.deathPlace,p.burial,(p.tags||[]).join(', '),(p.notes||'').replace(/\r?\n/g,' / '),par,sp].map(csvCell).join(';'));}
download('family-tree-'+new Date().toISOString().slice(0,10)+'.csv',new Blob(['\ufeff'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}));toast('Таблица сохранена. Открывается в Excel и Google Таблицах.',4000);}
function parseCsv(text){text=text.replace(/^\ufeff/,'');const first=text.split(/\r?\n/)[0]||'';const del=[';','\t',','].map(c=>[c,first.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
const rows=[];let row=[],cur='',q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=c;}
else if(c==='"')q=true;else if(c===del){row.push(cur);cur='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cur);cur='';rows.push(row);row=[];}else cur+=c;}
if(cur!==''||row.length){row.push(cur);rows.push(row);}return rows.filter(r=>r.some(c=>c.trim()));}
function colOf(h){h=norm(h).replace(/[^a-zа-я0-9 ]/g,' ').replace(/\s+/g,' ').trim();if(!h)return'';
if(h==='id'||h==='номер'||h==='код')return'id';if(/^(фио|полное имя|имя фамилия)$/.test(h))return'fio';
if(h.includes('мест')&&(h.includes('рожд')||h.includes('родил')))return'place';if(h.includes('мест')&&(h.includes('смерт')||h.includes('кончин')))return'deathPlace';
if(h.includes('захорон')||h.includes('похорон'))return'burial';if(h.includes('рожд')||h.includes('родил'))return'birth';if(h.includes('смерт')||h.includes('умер')||h.includes('кончин'))return'death';
if(h.includes('метк')||h.includes('тег'))return'tags';if(h.includes('заметк')||h.includes('примеч')||h.includes('коммент'))return'notes';
if(h.includes('родител'))return'parents';if(h.includes('отец'))return'father';if(h.includes('мать'))return'mother';if(h.includes('супруг')||h.includes('жена')||h==='муж')return'spouses';
if(h.startsWith('фамил'))return'last';if(h==='имя')return'first';if(h.startsWith('отчеств'))return'middle';if(h.startsWith('девич'))return'maiden';if(h==='пол')return'gender';return'';}
async function importCsv(file){const rows=parseCsv(await file.text());if(rows.length<2){toast('В таблице нет данных',4000);return;}
const cols=rows[0].map(colOf);if(!cols.some(c=>c==='last'||c==='first'||c==='fio')){toast('В первой строке не найдены столбцы «Фамилия» и «Имя» (или «ФИО»)',6000);return;}
const data=rows.slice(1);if(!await askBox('Добавить к текущему древу '+data.length+' чел. из таблицы?\n\nОтменить можно кнопкой ↶.',{ok:'Добавить'}))return;
UNDO.push();const idMap=new Map(),made=[];let baseY=80;for(const p of people.values())if(p.y!=null)baseY=Math.max(baseY,p.y+CH+GY);if(!people.size)baseY=80;
let k=0,bad=0;for(const r of data){const o={};r.forEach((v,i)=>{const c=cols[i];if(c&&String(v).trim())o[c]=String(v).trim();});
if(o.fio&&!o.last&&!o.first){const w=o.fio.split(/\s+/);o.last=w[0]||'';o.first=w[1]||'';o.middle=w.slice(2).join(' ');}
if(!o.last&&!o.first&&!o.middle)continue;const gd=norm(o.gender||'');
const p=blank({last:o.last||'',first:o.first||'',middle:o.middle||'',maiden:o.maiden||'',gender:/^(м|муж|male|m)/.test(gd)?'М':/^(ж|жен|female|f)/.test(gd)?'Ж':'',place:o.place||'',deathPlace:o.deathPlace||'',burial:o.burial||'',notes:o.notes||'',tags:o.tags?[...new Set(o.tags.split(/[;,]/).map(s=>s.trim()).filter(Boolean))]:[]});
for(const f of['birth','death']){if(o[f]){if(/^(\?|не\s?известн\S*)$/i.test(o[f])){p[f+'Unk']=true;continue;}if(!applyDateX(p,f,o[f],false))bad++;}}
p.x=80+(k%8)*(CW+GX);p.y=baseY+Math.floor(k/8)*(CH+40);await savePerson(p);made.push({p,o});if(o.id)idMap.set(o.id,p.id);k++;}
const ids=s=>String(s||'').split(/[;,\s]+/).filter(Boolean).map(t=>idMap.get(t)).filter(Boolean);let rc=0;const rl0=rels.length;
for(const{p,o}of made){for(const a of ids([o.parents,o.father,o.mother].filter(Boolean).join(' ')))if(a!==p.id)await addRel(a,p.id,'parent');for(const s of ids(o.spouses))if(s!==p.id)await addRel(p.id,s,'spouse');}
rc=rels.length-rl0;updateBadge();draw();toast('Добавлено людей: '+k+', связей: '+rc+(bad?' (не распознано дат: '+bad+')':'')+'. «Авто-раскладка» расставит карточки.',7000);}

/* ---------- Цвета карточек ---------- */
const PAL=['#e6194b','#3cb44b','#4363d8','#f58231','#911eb4','#2aa5a5','#d6409f','#9a6324','#7f8c00','#1f3a93','#e6b800','#6c7a89'];
const surKey=s=>{s=norm(s||'').replace(/[^а-яa-z-]/g,'');return s.replace(/(ская)$/,'ский').replace(/(цкая)$/,'цкий').replace(/(ова|ева|ина|ына)$/,m=>m.slice(0,-1)).replace(/ая$/,'ый');};
const MODES=[['off','выкл'],['sur','по фамилии'],['tag','по меткам'],['line','по линиям предков']];
let cmode=localStorage.getItem('cardColors')||'off',cKey='',pc=new Map(),leg=[],rootC=null;
if(!MODES.some(m=>m[0]===cmode))cmode='off';
function rebuildColors(){pc=new Map();leg=[];
if(cmode==='sur'||cmode==='tag'){const kf=cmode==='sur'?p=>surKey(p.maiden||p.last):p=>(p.tags||[])[0]?norm(p.tags[0]):'';const cnt=new Map(),lab=new Map();
for(const p of people.values()){const k=kf(p);if(!k)continue;cnt.set(k,(cnt.get(k)||0)+1);if(!lab.has(k))lab.set(k,cmode==='sur'?(p.maiden||p.last):p.tags[0]);}
const cm=new Map();[...cnt].filter(([k,n])=>cmode==='tag'||n>=2).sort((a,b)=>b[1]-a[1]).slice(0,PAL.length).forEach(([k,n],i)=>{cm.set(k,PAL[i]);leg.push([PAL[i],lab.get(k)+' ('+n+')']);});
for(const p of people.values()){const c=cm.get(kf(p));if(c)pc.set(p.id,c);}if(!leg.length)leg.push(['#999',cmode==='sur'?'Нет одинаковых фамилий':'Метки не заданы']);}
else if(cmode==='line'){const root=rootC&&people.has(rootC)?rootC:null;if(!root){leg.push(['#999','Выберите человека на схеме']);}else{
pc.set(root,'#2f9e5b');leg.push(['#2f9e5b','Выбранный: '+fullName(people.get(root))]);const ps=parentsOf(root).map(i=>people.get(i)).filter(Boolean);
let f=ps.find(p=>p.gender==='М'),m=ps.find(p=>p.gender==='Ж');const rest=ps.filter(p=>p!==f&&p!==m);if(!f)f=rest.shift();if(!m)m=rest.shift();
const walk=(st,col)=>{const q=[st.id],seen=new Set();while(q.length){const i=q.shift();if(seen.has(i))continue;seen.add(i);if(!pc.has(i))pc.set(i,col);for(const a of parentsOf(i))q.push(a);}};
if(f){walk(f,'#2b6cb0');leg.push(['#2b6cb0','Линия отца: '+fullName(f)]);}if(m){walk(m,'#c0392b');leg.push(['#c0392b','Линия матери: '+fullName(m)]);}if(!f&&!m)leg.push(['#999','У этого человека нет родителей в древе']);}}
updLegend();}
function updLegend(){let el=document.getElementById('lg27');if(cmode==='off'||!leg.length){if(el)el.style.display='none';return;}
if(!el){el=document.createElement('div');el.id='lg27';document.body.appendChild(el);}el.style.display='block';el.innerHTML='<b>'+esc(MODES.find(m=>m[0]===cmode)[1])+'</b>'+leg.map(([c,t])=>'<div><i style="background:'+c+'"></i>'+esc(t)+'</div>').join('');}
window.cardColor=p=>{if(cmode==='off')return'';if(cmode==='line'&&sel&&people.has(sel))rootC=sel;const k=cmode+'|'+rev+'|'+(cmode==='line'?rootC:'');if(k!==cKey){cKey=k;rebuildColors();}return pc.get(p.id)||'';};
function setMode(m){cmode=m;localStorage.setItem('cardColors',m);cKey='';if(m==='off')updLegend();draw();updModeBtn();}
function updModeBtn(){const b=document.querySelector('#bColors27 span:last-child');if(b)b.textContent='Цвета карточек: '+MODES.find(m=>m[0]===cmode)[1]+' ▸';}

/* ---------- Нумерация предков (Соса — Страдонитц) ---------- */
let sosa=new Map();
function calcSosa(root){const m=new Map(),dup=[],q=[[root,1]];while(q.length){const[id,n]=q.shift();if(n>=Math.pow(2,30))continue;if(m.has(id)){dup.push(id);continue;}m.set(id,n);
const ps=parentsOf(id).map(i=>people.get(i)).filter(Boolean);if(!ps.length)continue;let f=ps.find(p=>p.gender==='М'),mo=ps.find(p=>p.gender==='Ж');const rest=ps.filter(p=>p!==f&&p!==mo);if(!f)f=rest.shift();if(!mo)mo=rest.shift();
if(f)q.push([f.id,2*n]);if(mo)q.push([mo.id,2*n+1]);}return{m,dup};}
window.cardBadge=p=>sosa.size&&sosa.has(p.id)?'№'+sosa.get(p.id):'';
function openSosa(){if(!people.size){toast('Древо пока пустое',2000);return;}const d=mkDlg('ssdlg','Нумерация предков',720),B=d.querySelector('.v27b'),ps=sortedPeople();
B.innerHTML='<p class="v27n">Система Сосы — Страдонитца, принятая в генеалогии: человек получает №1, отец — №2, мать — №3, дедушка по отцу — №4 и так далее (у отца номер 2n, у матери 2n+1). Пол берётся из карточки.</p><div class="v27row"><select id="ssP" class="v27in" style="flex:1 1 220px">'+ps.map(p=>'<option value="'+p.id+'">'+esc(lbl(p))+'</option>').join('')+'</select><button type="button" id="ssShow" class="v27btn">Показать номера на схеме</button><button type="button" id="ssHide" class="v27btn v27sec">Скрыть номера</button><button type="button" id="ssCopy" class="v27btn v27sec">Копировать список</button></div><div id="ssI" class="v27n"></div><div id="ssL" style="max-height:44vh;overflow:auto"></div>';
const g=id=>B.querySelector('#'+id);g('ssP').value=String(sel&&people.has(sel)?sel:(rootC&&people.has(rootC)?rootC:ps[0].id));let cur=null;
const run=()=>{cur=calcSosa(+g('ssP').value);const rows=[...cur.m].sort((a,b)=>a[1]-b[1]);g('ssI').textContent='Предков найдено: '+(rows.length-1)+(cur.dup.length?'. Повторяются (родственные браки): '+cur.dup.length:'');
const tb=document.createElement('table');tb.className='v27t';const h=tb.createTHead().insertRow();['№','Поколение','Имя','Годы'].forEach(t=>{const c=document.createElement('th');c.textContent=t;h.appendChild(c);});
for(const[id,n]of rows){const p=people.get(id),tr=tb.insertRow();tr.insertCell().textContent=n;tr.insertCell().textContent=Math.floor(Math.log2(n))+1;const c=tr.insertCell(),a=document.createElement('span');a.className='v27l';a.textContent=fullName(p);a.onclick=()=>{d.close();centerOn(id);};c.appendChild(a);tr.insertCell().textContent=cardDates(p);}
g('ssL').innerHTML='';g('ssL').appendChild(tb);};
g('ssP').onchange=run;g('ssShow').onclick=()=>{sosa=cur.m;d.close();draw();toast('Номера показаны на карточках. Скрыть: «Нумерация предков» → «Скрыть номера».',5000);};
g('ssHide').onclick=()=>{sosa=new Map();draw();toast('Номера скрыты',1500);};
g('ssCopy').onclick=async()=>{const t=[...cur.m].sort((a,b)=>a[1]-b[1]).map(([id,n])=>n+'. '+fullName(people.get(id))+(people.get(id).birth?' ('+fdp(people.get(id),'birth')+')':'')).join('\n');try{await navigator.clipboard.writeText(t);toast('Список скопирован',2000);}catch(e){download('predki.txt',new Blob([t],{type:'text/plain;charset=utf-8'}));}};run();}

/* ---------- Хроника жизни и задачи в панели справа ---------- */
const _ie2=infoExtra;infoExtra=function(el,p,add){_ie2(el,p,add);
const yr=d=>{const m=/^(\d{4})/.exec(d||'');return m?+m[1]:null;},rowsL=[];
if(p.birth)rowsL.push({y:yr(p.birth),b:1,t:[fdp(p,'birth'),'Рождение',plShow(p.place)].filter(Boolean).join(' · ')});
for(const e of p.events||[])rowsL.push({y:yr(e.date),k:dkey(e.date),t:[fdp(e,'date'),e.type,plShow(e.place),e.text,(p.birth&&dkey(e.date)&&dkey(p.birth)&&!/^\D/.test(e.date))?ageTxt(p.birth,e.date):''].filter(Boolean).join(' · ')});
if(p.death||p.deathUnk)rowsL.push({y:yr(p.death),t:[p.death?fdp(p,'death'):'','Смерть',plShow(p.deathPlace),(p.birth&&p.death)?'в возрасте '+ageTxt(p.birth,p.death):''].filter(Boolean).join(' · ')});
const fam=[],fa=(d,txt,ds)=>{const k=dkey(d);if(!k)return;fam.push({y:yr(d),k,t:[ds,txt,(p.birth&&dkey(p.birth)&&/^\d/.test(d))?ageTxt(p.birth,d):''].filter(Boolean).join(' · ')});};
for(const r of rels){if(r.kind==='spouse'&&r.start&&(r.a===p.id||r.b===p.id)){const o=people.get(r.a===p.id?r.b:r.a);fa(r.start,'Союз'+(o?': '+fullName(o):''),fmtDate(r.start));}
if(r.kind==='parent'&&r.a===p.id){const c=people.get(r.b);if(c&&c.birth)fa(c.birth,'Рождение ребёнка: '+fullName(c),fdp(c,'birth'));}}
fam.sort((a,b)=>a.k.localeCompare(b.k));let lim=rowsL.length-((p.death||p.deathUnk)?1:0);
for(const f of fam){let at=lim;for(let i=p.birth?1:0;i<lim;i++){const k=rowsL[i].k;if(k&&k>f.k){at=i;break;}}rowsL.splice(at,0,f);lim++;}
if(rowsL.length){add('div','Жизнь по годам','k');const ul=document.createElement('ul'),wOn=localStorage.getItem('chronWorld')==='1';
const c=document.createElement('li');c.className='w ctl';const lb=document.createElement('label'),cb=document.createElement('input');cb.type='checkbox';cb.checked=wOn;cb.onchange=()=>{try{localStorage.setItem('chronWorld',cb.checked?'1':'0');}catch(e){}$('#info').dataset.key='';renderInfo();};lb.append(cb,document.createTextNode(' показывать, что было в мире'));c.appendChild(lb);ul.appendChild(c);
const world=wOn?eraList(p):[];let wi=0;
const addW=w=>{const li=document.createElement('li');li.className='w';li.textContent=w.t+(w.age>0?' · возраст '+w.age:'');ul.appendChild(li);};
for(const r of rowsL){if(!r.b&&r.y!=null)while(wi<world.length&&world[wi].s<=r.y)addW(world[wi++]);const li=document.createElement('li');li.style.cssText='cursor:default;color:inherit';li.textContent=r.t;ul.appendChild(li);}
while(wi<world.length)addW(world[wi++]);el.appendChild(ul);}
const tk=p.tasks||[];if(tk.length){add('div','Задачи по поиску','k');const ul=document.createElement('ul');for(const t of tk){const li=document.createElement('li');li.style.cssText='cursor:default;color:inherit';li.textContent=(t.done?'☑ ':'☐ ')+t.text+(t.due?' · до '+fmtDate(t.due):'');if(t.done)li.style.opacity='.6';ul.appendChild(li);}el.appendChild(ul);}
const b=add('button','+ Задача по поиску');b.style.cssText='margin-top:6px;padding:4px 8px;font-size:12px;cursor:pointer';b.onclick=()=>openTasks(p.id);};
const _ub2=updateBadge;updateBadge=function(){_ub2.apply(this,arguments);updTk();};
const _mp2=mergePeople;mergePeople=async function(a,b){const k=people.get(a),d=people.get(b);if(k&&d&&(d.tasks||[]).length)k.tasks=[...(k.tasks||[]),...d.tasks];return _mp2(a,b);};
const _bl=bkLife;bkLife=function(p){const s=_bl(p),n=sosa.get(p.id);return n?(s?s+' · ':'')+'№ '+n:s;};

/* ---------- Плакат, PNG, SVG ---------- */
function bounds(only){const ps=[...people.values()].filter(p=>p.x!=null&&(!only||only.has(p.id)));if(!ps.length)return null;const M=40;
const minx=Math.min(...ps.map(p=>p.x))-M,miny=Math.min(...ps.map(p=>p.y))-M;return{minx,miny,w:Math.max(...ps.map(p=>p.x))+CW+M-minx,h:Math.max(...ps.map(p=>p.y))+CH+M-miny};}
function drawTo(c,v2,only){const sv={ctx,view:{...view},T,sel};ctx=c.getContext('2d');view=v2;T=THEMES.light;sel=null;try{draw({W:c.width,H:c.height,only});}finally{ctx=sv.ctx;view=sv.view;T=sv.T;sel=sv.sel;}}
const K150=150/72;
function plan(bd,cols,land){const PW=land?842:595,PH=land?595:842,pw=Math.round(PW*K150),ph=Math.round(PH*K150),mg=Math.round(24*K150),lh=Math.round(14*K150),cw=pw-2*mg,ch=ph-2*mg-lh;
const sheetW=bd.w/cols,k=cw/sheetW,rows=Math.max(1,Math.ceil(bd.h*k/ch));return{PW,PH,pw,ph,mg,lh,cw,ch,sheetW,k,rows,cols,cmW:cols*cw/150*2.54,cmH:rows*ch/150*2.54};}
function pdfPages(pgs,PW,PH){const enc=new TextEncoder(),parts=[],offs=[];let len=0;const push=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length;};const n=pgs.length;
push('%PDF-1.4\n');offs[1]=len;push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
offs[2]=len;push('2 0 obj\n<< /Type /Pages /Kids ['+pgs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] /Count '+n+' >>\nendobj\n');
pgs.forEach((p,i)=>{const po=3+i*3,co=po+1,io=po+2,cs='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';
offs[po]=len;push(po+' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+io+' 0 R >> >> /Contents '+co+' 0 R >>\nendobj\n');
offs[co]=len;push(co+' 0 obj\n<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream\nendobj\n');
offs[io]=len;push(io+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+p.w+' /Height '+p.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.jpg.length+' >>\nstream\n');push(p.jpg);push('\nendstream\nendobj\n');});
const tot=3+n*3,xr=len;let x='xref\n0 '+tot+'\n0000000000 65535 f \n';for(let i=1;i<tot;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
push(x+'trailer\n<< /Size '+tot+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');return new Blob(parts,{type:'application/pdf'});}
async function makePoster(o,msg){await preloadImages();const bd=bounds(o.only);if(!bd)return null;const pl=plan(bd,o.cols,o.land),pgs=[];let n=0;
for(let r=0;r<pl.rows;r++)for(let c=0;c<pl.cols;c++){n++;msg('Лист '+n+' из '+(pl.rows*pl.cols)+'…');await new Promise(z=>setTimeout(z,15));
const tile=document.createElement('canvas');tile.width=pl.cw;tile.height=pl.ch;drawTo(tile,{s:pl.k,x:-(bd.minx+c*pl.sheetW)*pl.k,y:-(bd.miny+r*pl.ch/pl.k)*pl.k},o.only);
const pg=document.createElement('canvas');pg.width=pl.pw;pg.height=pl.ph;const g=pg.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,pl.pw,pl.ph);g.drawImage(tile,pl.mg,pl.mg+pl.lh);
g.strokeStyle='#aaa';g.lineWidth=1;g.setLineDash([8,6]);g.strokeRect(pl.mg+.5,pl.mg+pl.lh+.5,pl.cw-1,pl.ch-1);g.setLineDash([]);
g.fillStyle='#666';g.font=Math.round(9*K150)+'px Segoe UI,Arial';g.textBaseline='middle';g.fillText('Лист '+n+' из '+(pl.rows*pl.cols)+' · ряд '+(r+1)+', колонка '+(c+1),pl.mg,pl.mg+pl.lh/2);
pgs.push({jpg:await jpgBytes(pg),w:pl.pw,h:pl.ph});}
return pdfPages(pgs,pl.PW,pl.PH);}
const xml=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function buildSvg(only){const bd=bounds(only);if(!bd)return null;const TH=THEMES.light,P=people,o=[],inS=id=>!only||only.has(id);
o.push('<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.ceil(bd.w)+'" height="'+Math.ceil(bd.h)+'" viewBox="0 0 '+Math.ceil(bd.w)+' '+Math.ceil(bd.h)+'" font-family="Segoe UI,Arial,sans-serif"><rect width="100%" height="100%" fill="#fff"/><g transform="translate('+(-bd.minx).toFixed(1)+' '+(-bd.miny).toFixed(1)+')">');
for(const r of rels){if(r.kind!=='spouse')continue;const a=P.get(r.a),b=P.get(r.b);if(!a||!b||a.x==null||b.x==null||!inS(r.a)||!inS(r.b))continue;
const[l,rr]=a.x<b.x?[a,b]:[b,a],x1=l.x+CW,y1=l.y+CH/2,x2=rr.x,y2=rr.y+CH/2,dx=Math.max(30,Math.abs(x2-x1)/2),st=r.status||'married';
for(const d of(st==='partner'?[0]:[-2.5,2.5]))o.push('<path d="M'+x1+' '+(y1+d)+(curved&&y1!==y2?' C'+(x1+dx)+' '+(y1+d)+' '+(x2-dx)+' '+(y2+d)+' '+x2+' '+(y2+d):' L'+x2+' '+(y2+d))+'" fill="none" stroke="'+(st==='divorced'?TH.div:TH.sp)+'" stroke-width="2"'+(st==='divorced'?' stroke-dasharray="8 6"':'')+'/>');}
for(const c of P.values()){if(c.x==null||!inS(c.id))continue;const ps=parentsOf(c.id).map(i=>P.get(i)).filter(p=>p&&p.x!=null&&inS(p.id)),used=new Set();
const link=(sx,sy)=>{const tx=c.x+CW/2,ty=c.y,m=(sy+ty)/2;o.push('<path d="M'+sx+' '+sy+(curved?' C'+sx+' '+m+' '+tx+' '+m+' '+tx+' '+ty:' L'+sx+' '+m+' L'+tx+' '+m+' L'+tx+' '+ty)+'" fill="none" stroke="'+TH.line+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>');};
outer:for(const a of ps)for(const b of ps){if(a.id<b.id&&spousesOf(a.id).includes(b.id)&&a.y===b.y){link((a.x+b.x)/2+CW/2,a.y+CH/2);used.add(a.id);used.add(b.id);break outer;}}
for(const a of ps)if(!used.has(a.id))link(a.x+CW/2,a.y+CH);}
for(const p of P.values()){if(p.x==null||!inS(p.id))continue;const fill={'М':TH.m,'Ж':TH.f}[p.gender]||TH.n;
o.push('<rect x="'+p.x+'" y="'+p.y+'" width="'+CW+'" height="'+CH+'" rx="8" fill="'+fill+'" stroke="'+TH.edge+'"/>');
const cc=window.cardColor?cardColor(p):'';if(cc)o.push('<path d="M'+(p.x+8)+' '+p.y+' H'+(p.x+8)+' V'+(p.y+CH)+' H'+(p.x+8)+'" stroke="none"/><rect x="'+p.x+'" y="'+(p.y+3)+'" width="7" height="'+(CH-6)+'" fill="'+cc+'"/>');
let tx=p.x+10;if(p.photo){o.push('<clipPath id="c'+p.id+'"><rect x="'+(p.x+8)+'" y="'+(p.y+10)+'" width="80" height="80"/></clipPath><image href="'+p.photo+'" x="'+(p.x+8)+'" y="'+(p.y+10)+'" width="80" height="80" preserveAspectRatio="xMidYMid slice" clip-path="url(#c'+p.id+')"/>');tx=p.x+96;}
const maxW=p.x+CW-6-tx,dt=cardDates(p),ft=fitName(fullName(p),maxW,CH-16-(dt?18:0));
ft.lines.forEach((l,i)=>o.push('<text x="'+tx+'" y="'+(p.y+8+i*ft.lh+ft.fs*.85).toFixed(1)+'" font-size="'+ft.fs+'" font-weight="bold" fill="'+TH.text+'">'+xml(l)+'</text>'));
if(dt)o.push('<text x="'+tx+'" y="'+(p.y+CH-9)+'" font-size="12" fill="'+TH.sub+'">'+xml(dt)+'</text>');
const bt=window.cardBadge?cardBadge(p):'';if(bt)o.push('<rect x="'+(p.x+4)+'" y="'+(p.y-9)+'" width="'+(bt.length*7+10)+'" height="17" rx="8" fill="#2f6f62"/><text x="'+(p.x+9)+'" y="'+(p.y+3)+'" font-size="11" font-weight="bold" fill="#fff">'+xml(bt)+'</text>');}
o.push('</g></svg>');return o.join('\n');}
function openPoster(){if(!people.size){toast('Древо пока пустое',2000);return;}const d=mkDlg('psdlg','Плакат и картинки',660),B=d.querySelector('.v27b');
B.innerHTML='<div class="v27row"><label><input type="radio" name="psK" value="pdf" checked> <b>PDF-плакат</b>: древо режется на листы A4, которые склеиваются</label></div><div id="psPdf" class="v27grid"><label>Бумага<select id="psO" class="v27in"><option value="p">A4 книжная</option><option value="l">A4 альбомная</option></select></label><label>Листов по ширине<input id="psC" type="number" min="1" max="8" value="3" class="v27in"></label></div><div id="psInfo" class="v27n"></div>'
+'<div class="v27row"><label><input type="radio" name="psK" value="png"> <b>Картинка PNG</b> для просмотра и печати в типографии</label></div><div id="psPng" class="v27grid" style="display:none"><label>Размер<select id="psS" class="v27in"><option value="4000">Обычный (до 4000 px)</option><option value="8000">Крупный (до 8000 px)</option><option value="16000">Максимальный (до 16000 px)</option></select></label></div>'
+'<div class="v27row"><label><input type="radio" name="psK" value="svg"> <b>Векторная картинка SVG</b>: не теряет качества при любом увеличении</label></div><div class="v27row"><button type="button" id="psGo" class="v27btn">Создать</button><span id="psMsg" class="v27n"></span></div>';
const g=id=>B.querySelector('#'+id),kind=()=>B.querySelector('input[name=psK]:checked').value;
const info=()=>{const bd=bounds(null);if(!bd)return;const c=Math.max(1,Math.min(8,+g('psC').value||1)),pl=plan(bd,c,g('psO').value==='l');g('psInfo').textContent='Получится листов: '+pl.cols+' × '+pl.rows+' = '+(pl.cols*pl.rows)+'; размер плаката примерно '+Math.round(pl.cmW)+' × '+Math.round(pl.cmH)+' см.';};
const sw=()=>{g('psPdf').style.display=g('psInfo').style.display=kind()==='pdf'?'':'none';g('psPng').style.display=kind()==='png'?'':'none';};
B.querySelectorAll('input,select').forEach(e=>e.addEventListener('change',()=>{sw();info();}));B.querySelector('#psC').addEventListener('input',info);sw();info();
g('psGo').onclick=async()=>{const only=await askOnly(),msg=t=>g('psMsg').textContent=t,day=new Date().toISOString().slice(0,10);g('psGo').disabled=true;
try{if(kind()==='pdf'){const c=Math.max(1,Math.min(8,+g('psC').value||1)),bd=bounds(only),pl=plan(bd,c,g('psO').value==='l');if(pl.cols*pl.rows>80){msg('Слишком много листов ('+pl.cols*pl.rows+'). Уменьшите число листов по ширине.');g('psGo').disabled=false;return;}
const blob=await makePoster({cols:c,land:g('psO').value==='l',only},msg);download('family-tree-poster-'+day+'.pdf',blob);msg('Готово: PDF сохранён.');}
else if(kind()==='png'){msg('Рисую картинку…');const cv2=await renderAll(+g('psS').value,only);if(!cv2){g('psGo').disabled=false;return;}const blob=await new Promise(r=>cv2.toBlob(r,'image/png'));if(!blob)throw new Error('big');download('family-tree-'+day+'.png',blob);msg('Готово: '+cv2.width+' × '+cv2.height+' px.');}
else{msg('Собираю SVG…');const s=buildSvg(only);if(!s){toast('Нет карточек на схеме');g('psGo').disabled=false;return;}download('family-tree-'+day+'.svg',new Blob([s],{type:'image/svg+xml'}));msg('Готово: SVG сохранён.');}}
catch(e){msg('Не получилось создать файл (возможно, не хватило памяти). Выберите размер меньше.');}g('psGo').disabled=false;};}

/* ---------- Пароль при запуске ---------- */
const LK='lockHash',LSL='lockSalt',b64=u=>btoa(String.fromCharCode(...u)),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pwHash(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);return b64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,256)));}
const isLocked=()=>!!document.getElementById('lock27');
function showLock(){if(isLocked())return;document.documentElement.classList.add('locked');const el=document.createElement('div');el.id='lock27';
el.innerHTML='<form><h2>Генеалогическое древо</h2><p>Введите пароль</p><input id="lkIn" type="password" autocomplete="current-password"><button type="submit">Войти</button><div id="lkErr"></div><small>Пароль защищает только от случайного просмотра на этом устройстве. Данные в браузере не шифруются; для защиты файла используйте «Зашифрованную копию».</small></form>';
document.body.appendChild(el);el.querySelector('form').onsubmit=async e=>{e.preventDefault();const ok=(await pwHash(el.querySelector('#lkIn').value,ub64(localStorage.getItem(LSL))))===localStorage.getItem(LK);
if(ok){el.remove();document.documentElement.classList.remove('locked');}else{el.querySelector('#lkErr').textContent='Неверный пароль';el.querySelector('#lkIn').value='';}};setTimeout(()=>el.querySelector('#lkIn').focus(),50);}
window.addEventListener('keydown',e=>{if(isLocked()&&(e.target.id!=='lkIn'||e.key==='F1')){e.stopImmediatePropagation();e.preventDefault();}},true);
function updLockBtn(){const b=document.querySelector('#bLock27 span:last-child');if(b)b.textContent='Пароль при запуске: '+(localStorage.getItem(LK)?'вкл':'выкл')+'…';}
function openLockSettings(){if(!(window.crypto&&crypto.subtle)){toast('В этом браузере пароль недоступен (нужен безопасный адрес https://)',5000);return;}
const has=!!localStorage.getItem(LK),d=mkDlg('lkdlg','Пароль при запуске',560),B=d.querySelector('.v27b');
B.innerHTML='<p class="v27n">При открытии страницы программа попросит пароль. Это защита от случайного просмотра на этом устройстве: данные в браузере не шифруются. Для надёжной защиты файла используйте «Файл → Экспорт → Зашифрованная копия». Забытый пароль восстановить нельзя: придётся очистить данные сайта в браузере и загрузить древо из копии.</p>'
+(has?'<div class="row"><label>Текущий пароль</label><input id="lkOld" type="password" class="v27in"></div>':'')+'<div class="row"><label>'+(has?'Новый пароль':'Пароль')+'</label><input id="lkNew" type="password" class="v27in"></div><div class="row"><label>Повторите</label><input id="lkRep" type="password" class="v27in"></div><div id="lkMsg" style="color:#d9342b;min-height:20px"></div>'
+'<div class="v27row"><button type="button" id="lkSave" class="v27btn">'+(has?'Сменить пароль':'Установить пароль')+'</button>'+(has?'<button type="button" id="lkDel" class="v27btn v27sec">Убрать пароль</button><button type="button" id="lkNow" class="v27btn v27sec">Заблокировать сейчас</button>':'')+'</div>';
const g=id=>B.querySelector('#'+id),msg=t=>g('lkMsg').textContent=t;
const chkOld=async()=>!has||(await pwHash(g('lkOld').value,ub64(localStorage.getItem(LSL))))===localStorage.getItem(LK);
g('lkSave').onclick=async()=>{if(!await chkOld()){msg('Текущий пароль неверен');return;}const a=g('lkNew').value;if(a.length<4){msg('Пароль должен быть не короче 4 символов');return;}if(a!==g('lkRep').value){msg('Пароли не совпадают');return;}
const salt=crypto.getRandomValues(new Uint8Array(16));localStorage.setItem(LSL,b64(salt));localStorage.setItem(LK,await pwHash(a,salt));updLockBtn();d.close();toast('Пароль установлен. Он будет запрашиваться при открытии страницы.',4000);};
if(has){g('lkDel').onclick=async()=>{if(!await chkOld()){msg('Текущий пароль неверен');return;}localStorage.removeItem(LK);localStorage.removeItem(LSL);updLockBtn();d.close();toast('Пароль убран',2500);};g('lkNow').onclick=()=>{d.close();showLock();};}}
const ib=document.createElement('button');ib.id='bInstTop';ib.hidden=true;ib.title='Установить программу как приложение: ярлык и отдельное окно без панели браузера';ib.innerHTML='⤓︎<span class="ilb"> Установить как приложение</span>';
document.getElementById('barR').prepend(ib);let defP=null;
const isApp=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||navigator.standalone===true;
const updInst=()=>{ib.hidden=!defP||isApp();document.body.classList.toggle('iv',!ib.hidden);};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();defP=e;updInst();});
window.addEventListener('appinstalled',()=>{defP=null;updInst();toast('Приложение установлено: ярлык появился в меню «Пуск» или на рабочем столе',5000);});
ib.onclick=async()=>{if(!defP)return;const e=defP;defP=null;updInst();try{e.prompt();await e.userChoice;}catch(_){}};
try{matchMedia('(display-mode: standalone)').addEventListener('change',updInst);}catch(_){}
updInst();

/* ---------- Подключение к меню ---------- */
after('bTags',mkItem('bTasks27','☑︎','Задачи по поиску…','Что нужно найти или выяснить: метрики, архивные запросы, рассказы'),()=>openTasks());
after('bTasks27',mkItem('bFilt27','⌕︎','Поиск и фильтры…','Найти людей по месту, годам, метке и полноте данных'),openFilters);
after('bFilt27',mkItem('bChrono27','⌛︎','Хронология семьи…','Все события семьи по годам'),openChrono);
after('bChrono27',mkItem('bSosa27','№','Нумерация предков…','Номера Сосы — Страдонитца для предков выбранного человека'),openSosa);
after('bPdf',mkItem('bPoster27','▣︎','Плакат, PNG, SVG…','Большое древо на нескольких листах A4 и картинки высокого качества'),openPoster);
after('bIcs',mkItem('bCsvExp27','▦︎','Таблица (CSV для Excel)','Список людей в таблице'),()=>{const on=window.__privEnter&&window.__privEnter();try{return exportCsv();}finally{if(on)window.__privLeave();}});
after('bGedImp',mkItem('bCsvImp27','↙︎','Из таблицы (CSV)','Добавить людей из таблицы Excel или Google Таблиц'),()=>pickFile('.csv,.txt,.tsv,text/csv',importCsv));
after('bRestore',mkItem('bCmp27','⇆︎','Сравнить с копией…','Показать, что изменилось по сравнению с файлом копии'),openCompare);
after('bMini',mkItem('bColors27','◍︎','Цвета карточек: выкл','Цветная полоса на карточках: по фамилии, меткам или линиям предков. Наведите, чтобы выбрать режим'),e=>{e.stopPropagation();if(document.getElementById('colFly')&&Date.now()-colAt>500)colFlyClose();else{colFlyOpen();colSticky=true;}});
let colT=0,colAt=0,colSticky=false;
function colFlyClose(){clearTimeout(colT);colSticky=false;const m=document.getElementById('colFly');if(m)m.remove();}
function colFlyOpen(){clearTimeout(colT);const b=document.getElementById('bColors27');if(!b||document.getElementById('colFly'))return;
colAt=Date.now();const m=document.createElement('div');m.id='colFly';m.setAttribute('role','menu');
for(const [k,n] of MODES){const o=document.createElement('button');o.type='button';o.innerHTML='<span class="ck">'+(cmode===k?'✓':'')+'</span><span></span>';o.lastChild.textContent=n.charAt(0).toUpperCase()+n.slice(1);
o.onclick=ev=>{ev.stopPropagation();setMode(k);colFlyClose();document.getElementById('setMenu').classList.remove('open');};m.appendChild(o);}
document.body.appendChild(m);const r=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;let x=r.right+2,y=r.top;
if(innerWidth<700||x+w>innerWidth-4){x=Math.max(4,Math.min(r.left+12,innerWidth-w-4));y=r.bottom+2;}
m.style.left=x+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-h-4))+'px';
m.onmouseenter=()=>clearTimeout(colT);m.onmouseleave=()=>{if(!colSticky)colT=setTimeout(colFlyClose,250);};}
{const b=document.getElementById('bColors27');if(b){b.addEventListener('mouseenter',()=>{if(matchMedia('(hover:hover)').matches)colFlyOpen();});b.addEventListener('mouseleave',()=>{if(!colSticky)colT=setTimeout(colFlyClose,250);});}
const sm=document.getElementById('setMenu');if(sm)new MutationObserver(()=>{if(!sm.classList.contains('open'))colFlyClose();}).observe(sm,{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',e=>{if(e.key==='Escape')colFlyClose();});}
after('bFields',mkItem('bLock27','⚿︎','Пароль при запуске…','Защита от случайного просмотра'),openLockSettings);
updModeBtn();updLockBtn();updTk();if(cmode!=='off')cKey='';
if(localStorage.getItem(LK)){if(window.crypto&&crypto.subtle)showLock();else document.documentElement.classList.remove('locked');}


/* ---------- Контекстное меню ---------- */
let CLIP=null,cmAt=0;
const cm=document.createElement('div');cm.id='cm27';cm.setAttribute('role','menu');cm.style.display='none';document.body.appendChild(cm);
const cmOpen=()=>cm.style.display!=='none';
function cmClose(){cm.style.display='none';cm.innerHTML='';}
function cmFlip(sb){requestAnimationFrame(()=>{sb.style.left='100%';sb.style.right='auto';sb.style.top='-5px';const r=sb.getBoundingClientRect();if(r.right>innerWidth-4){sb.style.left='auto';sb.style.right='100%';}if(r.bottom>innerHeight-4)sb.style.top=(-5-(r.bottom-innerHeight+8))+'px';});}
function cmFill(box,items){let sep=true;for(const it of items){if(!it)continue;if(it==='-'){if(!sep){const s=document.createElement('div');s.className='cmsep';box.appendChild(s);sep=true;}continue;}sep=false;
const b=document.createElement('div');b.className='cmi'+(it.danger?' cmd':'')+(it.dis?' cmx':'');b.tabIndex=-1;b.setAttribute('role','menuitem');const l=document.createElement('span');l.textContent=(it.chk?'✓ ':'')+it.t;b.appendChild(l);
if(it.sub){b.classList.add('cmh');const a=document.createElement('span');a.className='cma';a.textContent='▸';b.appendChild(a);const sb=document.createElement('div');sb.className='cmsub';cmFill(sb,it.sub);b.appendChild(sb);
b.addEventListener('mouseenter',()=>cmFlip(sb));b.addEventListener('click',e=>{if(e.target.closest('.cmsub'))return;e.stopPropagation();b.classList.toggle('open');cmFlip(sb);});}
else if(!it.dis)b.addEventListener('click',e=>{e.stopPropagation();cmClose();setTimeout(()=>it.f(),0);});box.appendChild(b);}
if(box.lastChild&&box.lastChild.className==='cmsep')box.lastChild.remove();}
function cmShow(x,y,items){cm.innerHTML='';cmFill(cm,items);cm.style.display='block';cm.style.left='0px';cm.style.top='0px';const w=cm.offsetWidth,h=cm.offsetHeight;
cm.style.left=Math.max(4,Math.min(x,innerWidth-w-4))+'px';cm.style.top=Math.max(4,Math.min(y,innerHeight-h-4))+'px';cmAt=Date.now();}
async function copyText(t,ok){try{await navigator.clipboard.writeText(t);}catch(e){const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(_){}ta.remove();}toast(ok,2200);}
function cardText(p){const L=[fullName(p)];if(p.gender)L.push('Пол: '+(p.gender==='М'?'мужской':'женский'));
if(p.birth||p.birthUnk||p.place)L.push('Родился(ась): '+[dBirth(p),p.place].filter(Boolean).join(', '));if(p.death||p.deathUnk||p.deathPlace)L.push('Умер(ла): '+[dDeath(p),p.deathPlace].filter(Boolean).join(', '));if(p.burial)L.push('Захоронение: '+p.burial);
const nm=ids=>[...new Set(ids)].map(i=>people.get(i)).filter(Boolean).map(fullName).join('; ');const par=nm(parentsOf(p.id)),sp=nm(spousesOf(p.id)),ch=nm(rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b));
if(par)L.push('Родители: '+par);if(sp)L.push('Супруг(а): '+sp);if(ch)L.push('Дети: '+ch);if((p.tags||[]).length)L.push('Метки: '+p.tags.join(', '));if(p.notes)L.push('Заметки: '+p.notes);return L.join('\n');}
function cardItems(p){const coll=[];if(window.collBtns)collBtns((t,fn)=>coll.push({t,f:fn}),p.id);const id=p.id,pl=p.place||p.deathPlace,sur=p.last||p.maiden,tg=(p.tags||[])[0];
const like=[pl?{t:'Из того же места ('+pl+')',f:()=>openFilters({pl})}:null,sur?{t:'С той же фамилией ('+sur+')',f:()=>openFilters({q:sur})}:null,tg?{t:'С такой же меткой ('+tg+')',f:()=>openFilters({tag:tg})}:null].filter(Boolean);
return[{t:'Редактировать',f:()=>editPerson(id)},
{t:'Добавить',sub:[{t:'Родителя',f:()=>addRelNew(id,'parent')},{t:'Ребёнка',f:()=>addRelNew(id,'child')},{t:'Супруга(у)',f:()=>addRelNew(id,'spouse')},{t:'Брата или сестру',f:()=>addRelNew(id,'sibling')}]},
{t:'Связать с существующим…',f:()=>linkExisting(id)},{t:'Кем приходится…',f:()=>openRel(id)},'-',
{t:'Подсветить',sub:[{t:'Предков',f:()=>setHl('anc',id)},{t:'Потомков',f:()=>setHl('desc',id)},{t:'Кровных',f:()=>setBlood(id)},{t:'Только предков (остальных скрыть)',f:()=>{setHl('anc',id);hlHide=true;$('#hlOnly').textContent='Показать всех';draw();}},{t:'Только потомков (остальных скрыть)',f:()=>{setHl('desc',id);hlHide=true;$('#hlOnly').textContent='Показать всех';draw();}}]},
...coll,
{t:'Нумерация предков отсюда…',f:()=>{sel=id;openSosa();}},{t:'Цвета по линиям предков отсюда',f:()=>{sel=id;rootC=id;setMode('line');}},'-',
{t:'Задача по поиску…',f:()=>openTasks(id)},like.length?{t:'Найти похожих',sub:like}:null,
{t:'Копировать',sub:[{t:'Имя',f:()=>copyText(fullName(p),'Имя скопировано')},{t:'Данные текстом',f:()=>copyText(cardText(p),'Данные скопированы')},{t:'Карточку (для вставки на схему)',f:()=>{CLIP=JSON.parse(JSON.stringify(p));copyText(cardText(p),'Карточка скопирована: правый щелчок по пустому месту → «Вставить»');}}]},
{t:p.pinned?'Открепить карточку':'Закрепить карточку',f:async()=>{p.pinned=!p.pinned;await savePerson(p);draw();toast(p.pinned?'Карточка закреплена: её нельзя случайно сдвинуть':'Карточка откреплена',2500);}},'-',
{t:'Удалить…',danger:true,f:async()=>{if(await askBox('Удалить «'+fullName(p)+'» и все его связи?',{ok:'Удалить',danger:true})){await deletePerson(id);sel=null;$('#act').dataset.sel='';draw();}}}];}
function emptyItems(wx,wy){const pos=r=>{r.x=Math.round(wx-CW/2);r.y=Math.round(wy-CH/2);};const nm=CLIP?fullName(blank(CLIP)):'';
return[{t:'+ Человек здесь',f:async()=>{const r=await openEditor(blank(),null);if(!r)return;pos(r);await savePerson(r);sel=r.id;$('#act').dataset.sel='';draw();}},
CLIP?{t:'Вставить карточку: '+(nm.length>26?nm.slice(0,25)+'…':nm),f:async()=>{const c=JSON.parse(JSON.stringify(CLIP));delete c.id;c.pinned=false;pos(c);const p=await savePerson(blank(c));sel=p.id;$('#act').dataset.sel='';draw();toast('Вставлена копия карточки без связей',3000);}}:null,'-',
{t:'Авто-раскладка',f:()=>$('#bLay').click()},{t:'Показать всё древо',f:fit},hl?{t:'Снять подсветку',f:clearHl}:null];}
function groupItems(){const ids=[...msel],ps=ids.map(i=>people.get(i)).filter(Boolean),mv=ps.filter(p=>!p.pinned&&p.x!=null),allPinned=ps.every(p=>p.pinned);
const apply=async fn=>{if(mv.length<2){toast('Для выравнивания нужны минимум две незакреплённые карточки',3500);return;}UNDO.push();fn();for(const p of mv)await savePerson(p);draw();};
const each=async fn=>{UNDO.push();for(const p of ps){fn(p);await savePerson(p);}draw();};
return[ids.length===2?{t:'Родство между ними…',f:()=>openPair(ids)}:null,{t:'Подсветить выбранных',f:()=>setHlSet('Выбранные',new Set(ids))},
{t:'Выровнять',sub:[{t:'По верхнему краю',f:()=>apply(()=>{const y=Math.min(...mv.map(p=>p.y));mv.forEach(p=>p.y=y);})},{t:'По левому краю',f:()=>apply(()=>{const x=Math.min(...mv.map(p=>p.x));mv.forEach(p=>p.x=x);})},
{t:'Распределить по горизонтали',f:()=>apply(()=>{const s=[...mv].sort((a,b)=>a.x-b.x),x0=s[0].x,st=Math.max((s[s.length-1].x-x0)/(s.length-1),CW+20);s.forEach((p,i)=>p.x=Math.round(x0+i*st));})},
{t:'Распределить по вертикали',f:()=>apply(()=>{const s=[...mv].sort((a,b)=>a.y-b.y),y0=s[0].y,st=Math.max((s[s.length-1].y-y0)/(s.length-1),CH+20);s.forEach((p,i)=>p.y=Math.round(y0+i*st));})}]},'-',
{t:'Добавить метку…',f:async()=>{const v=((await askInput('Метка для выбранных ('+ids.length+' чел.):','',{ok:'Добавить'}))||'').trim();if(v){await each(p=>{p.tags=[...new Set([...(p.tags||[]),v])];});toast('Метка «'+v+'» добавлена',2500);}}},
{t:'Убрать метку…',f:async()=>{const have=[...new Set(ps.flatMap(p=>p.tags||[]))];if(!have.length){toast('У выбранных нет меток',2500);return;}const v=((await askInput('Какую метку убрать у выбранных?\nЕсть: '+have.join(', '),'',{ok:'Убрать'}))||'').trim();if(v){await each(p=>{p.tags=(p.tags||[]).filter(t=>t!==v);});toast('Метка «'+v+'» убрана',2500);}}},
{t:'Задача для выбранных…',f:async()=>{const v=((await askInput('Задача по поиску для выбранных ('+ids.length+' чел.):','',{ok:'Добавить'}))||'').trim();if(v){await each(p=>{p.tasks=[...(p.tasks||[]),{id:Date.now()+Math.random(),text:v,done:false,due:'',created:Date.now()}];});toast('Задача добавлена каждому',2500);}}},
{t:allPinned?'Открепить выбранных':'Закрепить выбранных',f:()=>each(p=>{p.pinned=!allPinned;})},'-',
{t:'Удалить выбранных…',danger:true,f:async()=>{if(await askBox('Удалить выбранных ('+ids.length+') и все их связи?',{ok:'Удалить',danger:true})){for(const id of ids)await deletePerson(id);msel.clear();sel=null;draw();}}}];}
function openCtx(ox,oy,cx,cy){if(isLocked())return;cmClose();const p=hit(ox,oy),[wx,wy]=toWorld(ox,oy);let items;
if(p){if(msel.size>1&&msel.has(p.id)){sel=p.id;draw();items=groupItems();}else{msel.clear();sel=p.id;draw();items=cardItems(p);}}else items=emptyItems(wx,wy);cmShow(cx,cy,items);}
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(Date.now()-cmAt<900&&cmOpen())return;openCtx(e.offsetX,e.offsetY,e.clientX,e.clientY);});
cm.addEventListener('contextmenu',e=>e.preventDefault());
let lpT=null,lpS=null;cv.addEventListener('pointerdown',e=>{clearTimeout(lpT);if(e.pointerType==='mouse'||e.button===2)return;lpS={x:e.offsetX,y:e.offsetY};const cx=e.clientX,cy=e.clientY;
lpT=setTimeout(()=>{if(ptrs.size!==1||!lpS)return;drag=null;band=null;openCtx(lpS.x,lpS.y,cx,cy);},550);});
cv.addEventListener('pointermove',e=>{if(lpT&&lpS&&Math.hypot(e.offsetX-lpS.x,e.offsetY-lpS.y)>8){clearTimeout(lpT);lpT=null;}});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{clearTimeout(lpT);lpT=null;}));
document.addEventListener('pointerdown',e=>{if(cmOpen()&&!cm.contains(e.target))cmClose();},true);
cv.addEventListener('wheel',()=>{if(cmOpen())cmClose();},{passive:true});window.addEventListener('resize',cmClose);window.addEventListener('blur',cmClose);
window.addEventListener('keydown',e=>{if(!cmOpen())return;if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();cmClose();return;}
const L=[...cm.children].filter(c=>c.classList.contains('cmi')&&!c.classList.contains('cmx')),i=L.indexOf(document.activeElement);
if(e.key==='ArrowDown'){e.preventDefault();(L[i+1]||L[0]).focus();}else if(e.key==='ArrowUp'){e.preventDefault();(L[i-1]||L[L.length-1]).focus();}else if(e.key==='Enter'&&i>=0){e.preventDefault();L[i].click();}},true);

/* ---------- Замок древа: вкладки и устройства ---------- */
const LOCKF='family_tree.lock',TTL=180000,BEAT=45000,APP_LOCK_KEY='fileLock';
const devId=(()=>{let d=localStorage.getItem('deviceId');if(!d){d=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('deviceId',d);}return d;})();
const sessId=Math.random().toString(36).slice(2)+Date.now().toString(36);
const guessName=()=>{const ua=navigator.userAgent,os=/Windows/.test(ua)?'Windows':/Android/.test(ua)?'Android':/Mac/.test(ua)?'Mac':/Linux/.test(ua)?'Linux':'ПК',br=/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Chrome\//.test(ua)?'Chrome':/Firefox\//.test(ua)?'Firefox':'браузер';return os+' · '+br;};
const devName=()=>localStorage.getItem('deviceName')||guessName();
const lockOn=()=>localStorage.getItem(APP_LOCK_KEY)!=='off'&&!!window.showDirectoryPicker;
let RO=false,mine=false,since=Date.now(),skipLock=false,tabBlocked=false,ovOpen=false,gateShown=false,dirH=null,tickBusy=false;
const ageTxt2=ms=>{const s=Math.max(0,Math.round(ms/1000));return s<60?s+' с':Math.round(s/60)+' мин';};
async function getDirL(){if(window.__testDir)return window.__testDir;try{return await tx('meta','readonly',s=>s.get('dir'));}catch(e){return null;}}
async function readLock(dir){try{const fh=await dir.getFileHandle(LOCKF);return JSON.parse(await(await fh.getFile()).text());}catch(e){return null;}}
async function writeLock(dir){const fh=await dir.getFileHandle(LOCKF,{create:true}),w=await fh.createWritable();await w.write(JSON.stringify({dev:devId,sess:sessId,name:devName(),since,beat:Date.now(),app:APP_VERSION}));await w.close();}
async function removeLock(dir){try{const l=await readLock(dir);if(l&&l.sess===sessId)await dir.removeEntry(LOCKF);}catch(e){}}
const fresh=l=>!!l&&(Date.now()-l.beat)<TTL;
const foreign=l=>fresh(l)&&l.dev!==devId;
function ov(id,title,text,btns){closeOv();ovOpen=true;document.documentElement.classList.add('flock');const el=document.createElement('div');el.id='flk27';
el.innerHTML='<div class="flbox"><h2>'+esc(title)+'</h2><p>'+text+'</p><div class="flb"></div></div>';const b=el.querySelector('.flb');
for(const[t,fn,sec]of btns){const x=document.createElement('button');x.type='button';x.textContent=t;if(sec)x.className='sec';x.onclick=fn;b.appendChild(x);}document.body.appendChild(el);return el;}
function closeOv(){const e=document.getElementById('flk27');if(e)e.remove();ovOpen=false;document.documentElement.classList.remove('flock');}
window.addEventListener('keydown',e=>{if(document.getElementById('flk27')&&!(e.target.closest&&e.target.closest('#flk27'))){e.stopImmediatePropagation();e.preventDefault();}},true);
function roBar(text){let b=document.getElementById('ro27');if(!b){b=document.createElement('div');b.id='ro27';document.body.appendChild(b);}
b.innerHTML='<span></span><button type="button" data-a="v">Показать копию из папки</button><button type="button" data-a="t">Взять управление</button>';b.firstChild.textContent=text;b.querySelector('[data-a=t]').onclick=()=>takeOver();b.querySelector('[data-a=v]').onclick=()=>{if(window.__viewCopy)window.__viewCopy();};b.style.display='flex';}
function enterRO(why){RO=true;closeOv();document.body.classList.add('ro');roBar('Режим просмотра: '+why+' Изменения не сохраняются.');}
function leaveRO(){RO=false;document.body.classList.remove('ro');const b=document.getElementById('ro27');if(b)b.style.display='none';}
async function takeOver(){if(!await askBox('Взять управление древом на этом устройстве?\n\nЕсли на другом устройстве были изменения, программа предложит загрузить или объединить новую копию из папки (также: «Файл → Импорт и копии → Объединить с…»). Работать с двух устройств одновременно нельзя: последняя запись затрёт предыдущую.',{ok:'Взять управление'}))return;
if(tabBlocked){toast('Сначала закройте программу в другой вкладке',3500);return;}
const dir=await getDirL();if(dir){try{if((await dir.queryPermission({mode:'readwrite'}))!=='granted')await dir.requestPermission({mode:'readwrite'});await writeLock(dir);mine=true;dirH=dir;}catch(e){toast('Не удалось записать замок в папку: '+e.message,4000);}}
closeOv();leaveRO();since=Date.now();toast('Управление взято. Программа проверит, нет ли в папке копии новее.',6000);}
function conflict(l,why){if(ovOpen||RO)return;const n=esc(l.name||'другое устройство'),a=ageTxt2(Date.now()-l.beat);
const text=(why==='lost'?'Другое устройство <b>«'+n+'»</b> взяло управление этим древом (сигнал '+a+' назад).':'Это древо сейчас открыто на другом устройстве: <b>«'+n+'»</b> (последний сигнал '+a+' назад).')+'<br><br>Если вы закрыли древо там, подождите до 3 минут: замок снимется сам. Работа с одним древом на двух устройствах сразу может затереть изменения.';
ov('flk','Древо занято',text,[['Проверить снова',()=>{closeOv();tick();}],['Только просмотр',()=>enterRO('древо занято устройством «'+(l.name||'?')+'».'),true],[why==='lost'?'Взять управление':'Всё равно открыть',()=>takeOver(),true]]);}
function gate(){if(gateShown||ovOpen)return;gateShown=true;
ov('gt','Проверка замка древа','Чтобы проверить, не открыто ли это древо на другом устройстве, браузеру нужен доступ к папке с копиями.',[['Проверить и открыть',async()=>{const d=await getDirL();try{if(d&&(await d.requestPermission({mode:'readwrite'}))==='granted'){closeOv();tick(true);return;}}catch(e){}closeOv();toast('Доступ не дан: замок не проверен',3500);},false],['Открыть без проверки',()=>{skipLock=true;closeOv();},true]]);}
async function tick(startup){if(RO||skipLock||tabBlocked||!lockOn()||tickBusy||(ovOpen&&!startup))return;tickBusy=true;try{const dir=await getDirL();if(!dir)return;dirH=dir;let perm='denied';try{perm=await dir.queryPermission({mode:'readwrite'});}catch(e){}
if(perm!=='granted'){if(!mine&&!gateShown)gate();return;}
const l=await readLock(dir);if(foreign(l)){if(mine){mine=false;conflict(l,'lost');}else conflict(l,'start');return;}
await writeLock(dir);if(!mine){mine=true;since=Date.now();}}catch(e){}finally{tickBusy=false;}}
window.addEventListener('pagehide',()=>{if(mine&&dirH)removeLock(dirH);});
(function guards(){const _tx=tx;tx=function(s,m,f){if(RO&&m==='readwrite')return Promise.reject(new Error('ro'));return _tx(s,m,f);};
const _sp=savePerson;savePerson=async function(p){if(RO)return p;return _sp.apply(this,arguments);};const _ar=addRel;addRel=async function(){if(RO)return;return _ar.apply(this,arguments);};
const _dr=delRel;delRel=async function(){if(RO)return;return _dr.apply(this,arguments);};const _dp=deletePerson;deletePerson=async function(){if(RO)return;return _dp.apply(this,arguments);};
const roMsg=()=>toast('Режим просмотра: изменения отключены. Нажмите «Взять управление» внизу.',3500);
for(const n of['editPerson','addRoot','addRelNew','linkExisting']){const f=window[n];if(typeof f==='function')window[n]=function(){if(RO){roMsg();return;}return f.apply(this,arguments);};}
const _u=UNDO.undo,_r=UNDO.redo;UNDO.undo=function(){if(RO){roMsg();return;}return _u.apply(this,arguments);};UNDO.redo=function(){if(RO){roMsg();return;}return _r.apply(this,arguments);};
window.addEventListener('unhandledrejection',e=>{if(RO&&e.reason&&e.reason.message==='ro'){e.preventDefault();roMsg();}});})();
if(navigator.locks){const tryLock=()=>navigator.locks.request('family-tree-'+(localStorage.getItem('curDb')||'familytree'),{ifAvailable:true},lock=>{if(!lock){tabBlocked=true;ov('tab','Программа уже открыта','Это древо уже открыто в другой вкладке или окне этого браузера. Закройте его там или откройте здесь только для просмотра.',[['Проверить снова',()=>{closeOv();tryLock();}],['Только просмотр',()=>{tabBlocked=false;enterRO('древо открыто в другой вкладке.');},true]]);return;}tabBlocked=false;setTimeout(()=>tick(true),200);return new Promise(()=>{});});tryLock();}
const _ai=window.afterInit;window.afterInit=async function(){if(_ai)await _ai.apply(this,arguments);setTimeout(()=>tick(true),300);setInterval(()=>tick(),BEAT);};
window.__lockApi={tick,get mine(){return mine;},get RO(){return RO;}};
function updLockItem(){const b=document.querySelector('#bFlock27 span:last-child');if(b)b.textContent='Замок между устройствами: '+(lockOn()?'вкл':'выкл');}
if(window.showDirectoryPicker){after('bAuto',mkItem('bFlock27','🔒︎','Замок между устройствами: вкл','Не даёт открыть древо одновременно на двух устройствах (файл family_tree.lock в папке копий)'),async()=>{const on=localStorage.getItem(APP_LOCK_KEY)!=='off';localStorage.setItem(APP_LOCK_KEY,on?'off':'on');if(on){if(mine&&dirH)await removeLock(dirH);mine=false;}else{skipLock=false;gateShown=false;tick(true);}updLockItem();toast(on?'Замок отключён':'Замок включён',2500);});
after('bFlock27',mkItem('bDevName27','🖥︎','Имя этого устройства…','Как это устройство будет называться в сообщении о занятом древе'),async()=>{const v=await askInput('Имя этого устройства (видно на других устройствах):',devName());if(v&&v.trim())localStorage.setItem('deviceName',v.trim());});updLockItem();}

/* ---------- Подсказка «Записать»: куда пишет ---------- */
(function(){const b=document.getElementById('bSave');if(!b)return;const base=b.title.split('\n')[0];
async function upd(){let line;if(!window.showDirectoryPicker)line='Куда: файл скачивается в папку загрузок браузера';else{const d=await getDirL();line=d&&d.name?'Куда: папка «'+d.name+'» (браузер не показывает полный путь)':'Куда: папка ещё не выбрана — будет предложено выбрать при первой записи';}
b.title=base+'\n'+line;}
b.addEventListener('mouseenter',upd);b.addEventListener('focus',upd);upd();})();

/* ---------- Поиск в списках выбора людей ---------- */
(function(){const IDS=['lWho','pSel','rA','rB','fnWho','tkP','ssP','qaP','mpP'],nrm=s=>(s||'').toLowerCase().replace(/ё/g,'е');
function enh(sel){if(sel._fs)return;sel._fs=1;const wrap=document.createElement('div');wrap.className='fsWrap';if(sel.style.flex)wrap.style.flex=sel.style.flex;
const inp=document.createElement('input');inp.type='search';inp.className='fsInp';inp.placeholder='Начните вводить имя…';inp.autocomplete='off';inp.setAttribute('aria-label','Поиск в списке');
sel.parentNode.insertBefore(wrap,sel);wrap.append(inp,sel);
let all=[];const snap=()=>{all=[...sel.options].map(o=>({v:o.value,t:o.textContent}));};snap();
const mo=new MutationObserver(()=>{snap();inp.value='';inp.classList.remove('no');});mo.observe(sel,{childList:true});
inp.addEventListener('input',()=>{const q=nrm(inp.value.trim()).split(/\s+/).filter(Boolean),cur=sel.value;let list=all;
if(q.length){const pre=all.filter(o=>o.v===''||q.every(w=>nrm(o.t).split(/[\s,()#.\-]+/).some(x=>x.startsWith(w))));const sub=all.filter(o=>o.v===''||q.every(w=>nrm(o.t).includes(w)));
list=pre.some(o=>o.v!=='')?pre:sub;if(!list.some(o=>o.v!=='')){inp.classList.add('no');return;}}
inp.classList.remove('no');sel.innerHTML='';for(const o of list){const e=document.createElement('option');e.value=o.v;e.textContent=o.t;sel.appendChild(e);}mo.takeRecords();
if(list.some(o=>o.v===cur))sel.value=cur;else if(sel.options.length){const f=[...sel.options].find(x=>x.value!=='')||sel.options[0];sel.value=f.value;}
if(sel.value!==cur)sel.dispatchEvent(new Event('change',{bubbles:true}));});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();sel.focus();}});}
const scan=r=>{(r.querySelectorAll?r:document).querySelectorAll(IDS.map(i=>'select#'+i).join(',')).forEach(enh);if(r.matches&&r.matches('select')&&IDS.includes(r.id))enh(r);};
scan(document);new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)scan(n);}).observe(document.body,{childList:true,subtree:true});})();
/* ---------- Ветка в новое древо ---------- */
async function extractBranch(ids,label){if(!ids||!ids.size)return;
const nm=await askInput('Название нового древа ('+ids.size+' чел.):',String(label||'Ветка').slice(0,60),{ok:'Создать'});if(!nm||!nm.trim())return;
const ps=[...ids].map(i=>people.get(i)).filter(Boolean),set=new Set(ps.map(p=>p.id)),rs=rels.filter(r=>set.has(r.a)&&set.has(r.b)),dbn='familytree_'+Date.now();
try{const nd=await new Promise((res,rej)=>{const r=indexedDB.open(dbn,2);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('persons',{keyPath:'id',autoIncrement:true});d.createObjectStore('rels',{keyPath:'id',autoIncrement:true});d.createObjectStore('meta');};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
await new Promise((res,rej)=>{const t=nd.transaction(['persons','rels','meta'],'readwrite');ps.forEach(p=>t.objectStore('persons').put(p));rs.forEach(r=>t.objectStore('rels').put(r));const ms=t.objectStore('meta'),sb={};ps.forEach(p=>{if(p.uid)sb[p.uid]=p.upd||0;});ms.put(sb,'syncBase');ms.put({db:curDb(),name:((trList().find(x=>x.db===curDb())||{}).name)||'Основное древо',t:Date.now()},'origin');t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});nd.close();}
catch(e){toast('Не удалось создать древо: '+e.message,6000);return;}
const l=trList();l.push({db:dbn,name:nm.trim()});localStorage.setItem('trees',JSON.stringify(l));
toast('Создано древо «'+nm.trim()+'»: '+ps.length+' чел., связей '+rs.length+'. В этом древе ничего не изменилось.',7000);
if(await askBox('Открыть новое древо «'+nm.trim()+'» сейчас?\n\nДля записи его копий выберите отдельную папку: «Записать» с зажатым Shift.',{ok:'Открыть',cancel:'Остаться здесь'})){localStorage.setItem('curDb',dbn);location.reload();}}
window.extractBranch=extractBranch;
$('#hlNew').onclick=()=>{if(hl)extractBranch(new Set(hl.set),(hl.mode==='anc'?'Предки: ':'Потомки: ')+fullName(people.get(hl.root)));};

/* ===== v3.0: метки правок, история карточки, слияние копий ===== */
const TRK=['last','first','middle','maiden','gender','birth','death','birthUnk','deathUnk','place','deathPlace','burial','birthSrc','deathSrc','sources','notes','tags','custom','events','birthQ','birth2','birthJ','birth2J','deathQ','death2','deathJ','death2J','alt'];
const TLBL={last:'фамилия',first:'имя',middle:'отчество',maiden:'девичья фамилия',gender:'пол',birth:'дата рождения',death:'дата смерти',birthUnk:'рождение неизвестно',deathUnk:'смерть неизвестна',place:'место рождения',deathPlace:'место смерти',burial:'захоронение',birthSrc:'источник рождения',deathSrc:'источник смерти',sources:'источники',notes:'заметки',tags:'метки',custom:'свои поля',events:'события',birthQ:'уточнение даты рождения',birth2:'конец периода рождения',birthJ:'дата рождения (ст. ст.)',birth2J:'конец периода рождения (ст. ст.)',deathQ:'уточнение даты смерти',death2:'конец периода смерти',deathJ:'дата смерти (ст. ст.)',death2J:'конец периода смерти (ст. ст.)',alt:'другие имена'};
const trkOf=p=>{const o={};for(const k of TRK){const v=p[k];if(v===undefined||v===''||v===false||(Array.isArray(v)&&!v.length)||(v&&typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).length))continue;o[k]=v;}return o;};
const trkStr=p=>JSON.stringify(trkOf(p));
const newUid=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const lastS=new Map();let TOMB=[],SYNC={};
const metaGet=async k=>{try{return await tx('meta','readonly',s=>s.get(k));}catch(e){return undefined;}};
const metaSet=async(k,v)=>{try{await tx('meta','readwrite',s=>s.put(v,k));}catch(e){}};
const snapAll=()=>{lastS.clear();for(const p of people.values())lastS.set(p.id,trkStr(p));};
const saveTomb=()=>{if(TOMB.length>3000)TOMB=TOMB.slice(-3000);metaSet('tomb',TOMB);};
const relKey=(ua,ub,kind)=>'r:'+(kind==='spouse'&&ua>ub?ub+'|'+ua:ua+'|'+ub)+'|'+kind;
const rkeyOf=r=>{const a=people.get(r.a),b=people.get(r.b);return a&&b&&a.uid&&b.uid?relKey(a.uid,b.uid,r.kind):null;};
const diffKeys=(a,b)=>TRK.filter(k=>JSON.stringify(a[k]||'')!==JSON.stringify(b[k]||'')&&!((a[k]===undefined||a[k]===false||a[k]==='')&&(b[k]===undefined||b[k]===false||b[k]==='')));
{const _la=loadAll;loadAll=async function(){await _la.apply(this,arguments);
const ch=[];for(const p of people.values())if(!p.uid){p.uid='L'+p.id;ch.push(p);}
if(ch.length&&!RO)try{await new Promise((res,rej)=>{const t=db.transaction('persons','readwrite');ch.forEach(p=>t.objectStore('persons').put(p));t.oncomplete=res;t.onerror=()=>rej(t.error);});}catch(e){}
TOMB=(await metaGet('tomb'))||[];SYNC=(await metaGet('syncBase'))||{};snapAll();};}
{const _sp=savePerson;savePerson=async function(p){if(!p.uid)p.uid=newUid();
if(!RO){const cur=trkStr(p),prev=p.id?lastS.get(p.id):undefined;
if(prev!==undefined&&prev!==cur){const hh=(p.hist=(p.hist||[]).slice());hh.push({t:Date.now(),d:JSON.parse(prev)});while(hh.length>15)hh.shift();p.upd=Date.now();}
else if(prev===undefined)p.upd=Date.now();}
const r=await _sp.call(this,p);if(r&&r.id!=null)lastS.set(r.id,trkStr(r));return r;};}
{const _dp=deletePerson;deletePerson=async function(id){const p=people.get(id);if(p&&p.uid&&!RO){TOMB=TOMB.filter(x=>x.k!=='p:'+p.uid);TOMB.push({k:'p:'+p.uid,t:Date.now()});saveTomb();}return _dp.apply(this,arguments);};
const _dr=delRel;delRel=async function(r){const k=rkeyOf(r);if(k&&!RO){TOMB=TOMB.filter(x=>x.k!==k);TOMB.push({k,t:Date.now()});saveTomb();}return _dr.apply(this,arguments);};
const _ar=addRel;addRel=async function(a,b,kind){const A=people.get(a),B=people.get(b);if(A&&B&&A.uid&&B.uid&&!RO){const k=relKey(A.uid,B.uid,kind);if(TOMB.some(t=>t.k===k)){TOMB=TOMB.filter(t=>t.k!==k);saveTomb();}}return _ar.apply(this,arguments);};
const _bd=buildData;buildData=function(){const d=_bd.apply(this,arguments);d.tomb=TOMB;return d;};
const _ua=UNDO.apply;UNDO.apply=async function(){const r=await _ua.apply(this,arguments);snapAll();return r;};
const _ij=importJsonText;importJsonText=async function(text,label){let d=null;try{d=JSON.parse(text);}catch(e){}
const before=people.size,r=await _ij.apply(this,arguments);
if(d&&Array.isArray(d.people)&&people.size===d.people.length&&d.people.length){TOMB=Array.isArray(d.tomb)?d.tomb:[];saveTomb();SYNC={};for(const p of people.values())SYNC[p.uid]=p.upd||0;metaSet('syncBase',SYNC);}return r;};}
const _oe=openEditor;openEditor=function(data,pid){window.__edData=data;window.__edPid=pid;const pr=_oe.apply(this,arguments);const b=$('#xHist');if(b)b.style.display=(pid&&data.hist&&data.hist.length)?'':'none';return pr;};
const fmtDT=t=>{const d=new Date(t),P=n=>String(n).padStart(2,'0');return P(d.getDate())+'.'+P(d.getMonth()+1)+'.'+d.getFullYear()+' '+P(d.getHours())+':'+P(d.getMinutes());};
function showHist(){const data=window.__edData;if(!data||!data.hist||!data.hist.length)return;const f=$('#f'),d=mkDlg('histdlg','История изменений: '+fullName(data),640),B=d.querySelector('.v27b');
B.innerHTML='<p class="v27n">Здесь сохраняются последние 15 версий основных данных карточки (без фото и файлов). «Вернуть» подставит старые значения в открытую карточку; они применятся, когда вы нажмёте «Сохранить». События и свои поля при возврате не меняются.</p>';
const hs=data.hist;let next=trkOf(data);for(let i=hs.length-1;i>=0;i--){const v=hs[i],ks=diffKeys(v.d,next),row=document.createElement('div');row.className='v27row';row.style.cssText='justify-content:space-between;border-bottom:1px solid #8883;padding:6px 0';
const s=document.createElement('span');s.textContent=fmtDT(v.t)+' — было иначе: '+(ks.map(k=>TLBL[k]).join(', ')||'мелкие правки');const bt=document.createElement('button');bt.type='button';bt.className='v27btn';bt.textContent='Вернуть';
bt.onclick=()=>{const x=v.d;for(const k of FIELDS)f.elements[k].value=DATEF.includes(k)?fmtDate(x[k]):(x[k]||'');f.elements.gender.value=x.gender||'';f.elements.notes.value=x.notes||'';const t=$('#xTags');if(t)t.value=(x.tags||[]).join(', ');
$('#xBU').checked=!!x.birthUnk&&!x.birth;$('#xDU').checked=!!x.deathUnk&&!x.death;$('#xBU').dispatchEvent(new Event('change'));$('#xDU').dispatchEvent(new Event('change'));f.elements.birth.dispatchEvent(new Event('input'));f.elements.death.dispatchEvent(new Event('input'));d.close();toast('Значения подставлены. Нажмите «Сохранить», чтобы применить.',4000);};
row.append(s,bt);B.appendChild(row);next=v.d;}}
window.showHist=showHist;$('#xHist').onclick=showHist;
/* ----- слияние копий ----- */
function planMerge(R){const byU=new Map([...people.values()].map(p=>[p.uid,p])),rp=R.people.map(p=>{const q={...p};if(!q.uid)q.uid='L'+q.id;return q;}),rBy=new Map(rp.map(p=>[p.uid,p])),rt=new Map((R.tomb||[]).map(x=>[x.k,x.t])),lt=new Map(TOMB.map(x=>[x.k,x.t]));
const plan={add:[],take:[],keep:0,conf:[],del:[],relAdd:[],relDel:[],rp,same:0};
for(const r of rp){const l=byU.get(r.uid);if(!l){const t=lt.get('p:'+r.uid);if(t&&t>=(r.upd||0))continue;plan.add.push(r);continue;}
if(trkStr(l)===trkStr(r)&&(l.photo||'').length===(r.photo||'').length&&(l.gallery||[]).length===(r.gallery||[]).length){plan.same++;continue;}
const base=SYNC[r.uid]||0,lc=(l.upd||0)>base,rc=(r.upd||0)>base;
if(rc&&!lc)plan.take.push({l,r});else if(lc&&rc)plan.conf.push({l,r,pick:(r.upd||0)>(l.upd||0)?'r':'l'});else plan.keep++;}
for(const l of people.values())if(!rBy.has(l.uid)){const t=rt.get('p:'+l.uid);if(t&&t>=(l.upd||0))plan.del.push(l);}
const rid=new Map(rp.map(p=>[p.id,p.uid])),lid=new Map([...people.values()].map(p=>[p.uid,p.id])),have=new Set(rels.map(rkeyOf).filter(Boolean)),delU=new Set(plan.del.map(p=>p.uid));
for(const r of R.rels||[]){const ua=rid.get(r.a),ub=rid.get(r.b);if(!ua||!ub)continue;const k=relKey(ua,ub,r.kind);if(have.has(k)||lt.has(k)||delU.has(ua)||delU.has(ub))continue;if(!lid.has(ua)&&!plan.add.some(p=>p.uid===ua))continue;if(!lid.has(ub)&&!plan.add.some(p=>p.uid===ub))continue;plan.relAdd.push({ua,ub,r});}
for(const r of rels){const k=rkeyOf(r);if(k&&rt.has(k)&&!plan.relAdd.some(x=>relKey(x.ua,x.ub,x.r.kind)===k))plan.relDel.push(r);}
return plan;}
async function applyMerge(R,plan){pushUndo();const lid=new Map([...people.values()].map(p=>[p.uid,p.id]));
for(const{l,r}of plan.take.concat(plan.conf.filter(c=>c.pick==='r'))){const o={...r,id:l.id,x:l.x,y:l.y,hist:l.hist};await tx('persons','readwrite',s=>s.put(o));people.set(o.id,o);}
for(const r of plan.add){const o={...r};delete o.id;[o.x,o.y]=freeSpot(r.x!=null?r.x:100,r.y!=null?r.y:100);const k=await tx('persons','readwrite',s=>s.add(o));o.id=k;people.set(k,o);lid.set(o.uid,k);}
for(const l of plan.del)await deletePerson(l.id);
for(const r of plan.relDel)await delRel(r);
for(const{ua,ub,r}of plan.relAdd){let a=lid.get(ua),b=lid.get(ub);if(a==null||b==null)continue;if(r.kind==='spouse'&&a>b)[a,b]=[b,a];const nr={...r,a,b};delete nr.id;nr.id=await tx('rels','readwrite',s=>s.add(nr));rels.push(nr);}
for(const x of R.tomb||[]){if(!TOMB.some(t=>t.k===x.k&&t.t>=x.t)){TOMB=TOMB.filter(t=>t.k!==x.k);TOMB.push(x);}}saveTomb();
SYNC={};for(const p of people.values())SYNC[p.uid]=p.upd||0;metaSet('syncBase',SYNC);snapAll();wrote();updateBadge();draw();}
function openMerge(R,srcLabel){const plan=planMerge(R),d=mkDlg('mgdlg','Слияние с копией '+srcLabel,680),B=d.querySelector('.v27b');
const nm=p=>fullName(p)||'(без имени)';
B.innerHTML='<p class="v27n">Ваши правки сохраняются. Из копии берутся новые люди и те карточки, которые менялись только там. Если карточку меняли и здесь, и там, ниже можно выбрать, какой вариант оставить.</p>';
const ul=document.createElement('ul');ul.style.cssText='margin:6px 0 10px 18px';const li=t=>{const x=document.createElement('li');x.textContent=t;ul.appendChild(x);};
li('Новых людей из копии: '+plan.add.length+(plan.add.length?' ('+plan.add.slice(0,5).map(nm).join(', ')+(plan.add.length>5?'…':'')+')':''));
li('Обновится из копии (менялись только там): '+plan.take.length+(plan.take.length?' ('+plan.take.slice(0,5).map(x=>nm(x.r)).join(', ')+(plan.take.length>5?'…':'')+')':''));
li('Ваши правки остаются: '+plan.keep+'; без отличий: '+plan.same);li('Конфликтов: '+plan.conf.length);
if(plan.del.length)li('Удалены в копии и будут удалены здесь: '+plan.del.map(nm).join(', '));
li('Связей добавится: '+plan.relAdd.length+', удалится: '+plan.relDel.length);B.appendChild(ul);
for(const c of plan.conf){const box=document.createElement('div');box.className='dup';const ks=diffKeys(c.l,c.r);box.innerHTML='<b></b><div style="font-size:13px;opacity:.85"></div>';box.firstChild.textContent=nm(c.l);box.lastChild.textContent='Различается: '+(ks.map(k=>TLBL[k]).join(', ')||'файлы/фото')+'. Здесь менялось '+(c.l.upd?fmtDT(c.l.upd):'—')+', в копии '+(c.r.upd?fmtDT(c.r.upd):'—')+'.';
for(const[v,t]of[['l','Оставить мой вариант'],['r','Взять из копии']]){const lb=document.createElement('label');lb.style.cssText='display:inline-flex;gap:5px;margin:4px 14px 0 0;cursor:pointer';const rd=document.createElement('input');rd.type='radio';rd.name='mg'+c.l.id;rd.checked=c.pick===v;rd.onchange=()=>{c.pick=v;};lb.append(rd,document.createTextNode(t));box.appendChild(lb);}B.appendChild(box);}
const total=plan.add.length+plan.take.length+plan.conf.length+plan.del.length+plan.relAdd.length+plan.relDel.length;
const ft=d.querySelector('.ft'),ok=document.createElement('button');ok.type='button';ok.textContent=total?'Применить слияние':'Ничего менять не нужно';ok.disabled=!total&&false;
ok.onclick=async()=>{ok.disabled=true;try{await applyMerge(R,plan);toast('Слияние выполнено. Отменить можно кнопкой ↶.',5000);}catch(e){toast('Ошибка слияния: '+e.message,6000);}d.close();};ft.prepend(ok);}
window.__v3={planMerge,applyMerge,openMerge,get TOMB(){return TOMB;},get SYNC(){return SYNC;}};
async function mergeFromBlob(text,label){let R;try{R=JSON.parse(text);if(!Array.isArray(R.people)||!Array.isArray(R.rels))throw 0;}catch(e){toast('Не удалось прочитать копию',4000);return;}openMerge(R,label);}
async function mergeStart(){const d=mkDlg('mgsrc','Слить с копией',520),B=d.querySelector('.v27b');B.innerHTML='<p class="v27n">Объединяет вашу работу с копией, сделанной на другом устройстве, ничего не затирая. Перед слиянием можно отменить кнопкой ↶.</p><div class="v27row"></div>';const row=B.lastChild;
const mk=(t,fn)=>{const b=document.createElement('button');b.type='button';b.className='v27btn';b.textContent=t;b.onclick=fn;row.appendChild(b);};
if(window.showDirectoryPicker)mk('Копия из папки записи',async()=>{d.close();try{const dir=await getDirHandle(false),fh=await dir.getFileHandle('family_tree_backup.json');mergeFromBlob(await(await fh.getFile()).text(),'из папки «'+dir.name+'»');}catch(e){if(e.name!=='AbortError')toast('Не удалось прочитать копию: '+e.message,5000);}});
mk('Выбрать файл…',()=>{d.close();pickFile('.json,application/json',async f=>mergeFromBlob(await f.text(),'из файла'));});}
if(document.getElementById('bRestore'))after('bRestore',mkItem('bMerge27','⇆︎','Слить с копией…','Объединить с копией другого устройства, не затирая свои правки'),mergeStart);

/* ===== v3.0: эпоха, биография, кровные, голос ===== */
const ERA=[[1812,1812,'Отечественная война 1812 года'],[1853,1856,'Крымская война'],[1861,1861,'Отмена крепостного права'],[1877,1878,'Русско-турецкая война'],[1904,1905,'Русско-японская война'],[1905,1907,'Первая русская революция'],[1914,1918,'Первая мировая война'],[1917,1917,'Февральская и Октябрьская революции'],[1918,1922,'Гражданская война'],[1921,1922,'Голод в Поволжье'],[1922,1922,'Образование СССР'],[1929,1933,'Коллективизация'],[1932,1933,'Голод в СССР'],[1937,1938,'Массовые репрессии'],[1939,1945,'Вторая мировая война'],[1941,1945,'Великая Отечественная война'],[1941,1944,'Блокада Ленинграда'],[1946,1947,'Послевоенный голод'],[1953,1953,'Смерть Сталина'],[1957,1957,'Запуск первого спутника'],[1961,1961,'Полёт Гагарина'],[1979,1989,'Война в Афганистане'],[1986,1986,'Авария на Чернобыльской АЭС'],[1991,1991,'Распад СССР'],[2020,2022,'Пандемия COVID-19']];
function eraList(p){const b=+((p.birth||'').slice(0,4));if(!b)return[];const dd=p.death?+p.death.slice(0,4):0,now=new Date().getFullYear(),end=dd||(p.deathUnk?b+80:Math.min(b+95,now));
return ERA.filter(e=>e[1]>=b&&e[0]<=end).map(e=>({s:e[0],t:(e[0]===e[1]?e[0]:e[0]+'–'+e[1])+': '+e[2],age:e[0]-b}));}
window.eraList=eraList;
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],MONP=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
function dtxt(s){const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(s||'');if(!m)return'';if(m[3])return(+m[3])+' '+MON[+m[2]-1]+' '+m[1]+' года';if(m[2])return'в '+MONP[+m[2]-1]+' '+m[1]+' года';return'в '+m[1]+' году';}
function dtxtp(p,k){const s=p[k],q=p[k+'Q'];if(!s)return'';let t;if(q==='bet'&&p[k+'2']){const a=s,b=p[k+'2'];t=(/^\d{4}$/.test(a)&&/^\d{4}$/.test(b))?'между '+a+' и '+b+' годами':'между '+fmtDate(a)+' и '+fmtDate(b);}else if(QW[q]){const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(s);t=m?QW[q]+' '+(m[3]?(+m[3])+' '+MON[+m[2]-1]+' ':m[2]?MON[+m[2]-1]+' ':'')+m[1]+' года':dtxt(s);}else t=dtxt(s);if(p[k+'J'])t+=' (по старому стилю '+fmtDate(p[k+'J'])+')';return t;}
function bioText(p){const M=p.gender==='М',F=p.gender==='Ж',born=M?'родился':F?'родилась':'родился(ась)',died=M?'умер':F?'умерла':'умер(ла)',buried=M?'Похоронен':F?'Похоронена':'Место захоронения',L=[];
const nm=id=>{const q=people.get(id);return q?fullName(q):'';};
let s=fullName(p);if(p.birth)s+=' '+born+' '+dtxtp(p,'birth');else if(p.birthUnk)s+=': дата рождения неизвестна';else s+='';s+='.';if(p.place)s+=' Место рождения: '+p.place+'.';L.push(s);
const par=[...new Set(parentsOf(p.id))].map(nm).filter(Boolean);if(par.length)L.push('Родители: '+par.join(' и ')+'.');
const sib=[...new Set(par.length?parentsOf(p.id).flatMap(a=>rels.filter(r=>r.kind==='parent'&&r.a===a).map(r=>r.b)).filter(i=>i!==p.id):[])].map(nm).filter(Boolean);if(sib.length)L.push('Братья и сёстры: '+sib.join(', ')+'.');
const sps=[...new Set(spousesOf(p.id))];if(sps.length)L.push('Семья: '+sps.map(id=>{const r=spouseRel(p.id,id),d=r&&r.start?' (брак '+dtxt(r.start).replace(/^в /,'')+')':'';return nm(id)+d;}).join('; ')+'.');
const ch=[...new Set(rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b))].map(id=>people.get(id)).filter(Boolean);if(ch.length)L.push('Дети: '+ch.map(c=>fullName(c)+(c.birth?' (р. '+c.birth.slice(0,4)+')':'')).join(', ')+'.');
const ev=(p.events||[]).filter(e=>e.type||e.text).slice();
if(ev.length)L.push('Из жизни: '+ev.map(e=>[e.date?fdp(e,'date'):'',e.type,e.text,e.place].filter(Boolean).join(', ')).join('; ')+'.');
if(p.death||p.deathUnk){let d=p.death?capFirst(died)+' '+dtxtp(p,'death'):'Дата смерти неизвестна';const ag=ageOf(p);if(ag)d+=' (в возрасте '+(p.birthQ||p.deathQ?'около ':'')+ag.n+' '+yearsWord(ag.n)+(ag.approx&&!(p.birthQ||p.deathQ)?', по годам':'')+')';d+='.';if(p.deathPlace)d+=' Место смерти: '+p.deathPlace+'.';if(p.burial)d+=' '+buried+': '+p.burial+'.';L.push(d);}
else{const ag=ageOf(p);if(ag&&p.birth)L.push('Возраст: '+(p.birthQ?'около ':'')+ag.n+' '+yearsWord(ag.n)+'.');}
return L.join('\n\n');}
function capFirst(t){return t?t[0].toUpperCase()+t.slice(1):t;}
function showBio(id){const p=people.get(id);if(!p)return;const d=mkDlg('biodlg','Биография: '+fullName(p),640),B=d.querySelector('.v27b');
B.innerHTML='<p class="v27n">Текст собран автоматически из данных карточки. Поправьте его, как нужно, и добавьте в заметки или скопируйте.</p><textarea id="bioT" rows="14" style="width:100%;box-sizing:border-box;font:inherit;padding:8px"></textarea><div class="v27row" style="margin-top:8px"></div>';
const ta=B.querySelector('#bioT');ta.value=bioText(p);const row=B.lastChild;
const mk=(t,fn)=>{const b=document.createElement('button');b.type='button';b.className='v27btn';b.textContent=t;b.onclick=fn;row.appendChild(b);};
mk('Добавить в заметки',async()=>{if(RO){toast('Режим просмотра: изменения отключены',3000);return;}const q=people.get(id),t=ta.value.trim();if(!t)return;await savePerson({...q,notes:(q.notes?q.notes+'\n\n':'')+t});toast('Добавлено в заметки',2500);renderInfo();d.close();});
mk('Копировать',async()=>{try{await navigator.clipboard.writeText(ta.value);toast('Скопировано',1500);}catch(e){ta.select();document.execCommand('copy');toast('Скопировано',1500);}});}
window.showBio=showBio;window.bioText=bioText;
{const _ie=window.infoExtra;window.infoExtra=function(el,p,add){if(_ie)_ie.apply(this,arguments);
const bb=add('button','Составить биографию','ed');bb.title='Собрать связный текст из данных карточки';bb.onclick=()=>showBio(p.id);};}
function setBlood(root){const anc=new Set([root]),q=[root];while(q.length){const x=q.shift();for(const n of parentsOf(x))if(!anc.has(n)){anc.add(n);q.push(n);}}
const set=new Set(anc),q2=[...anc];while(q2.length){const x=q2.shift();for(const r of rels)if(r.kind==='parent'&&r.a===x&&!set.has(r.b)){set.add(r.b);q2.push(r.b);}}
hl={mode:'blood',root,set};$('#hlTxt').textContent='Кровные родственники: '+fullName(people.get(root))+' ('+set.size+' чел.)';$('#hlbar').style.display='block';draw();}
window.setBlood=setBlood;
function feedFile(f){const fi=$('#galFile'),dt=new DataTransfer();dt.items.add(f);fi.files=dt.files;fi.dispatchEvent(new Event('change'));}
let recMR=null;
$('#galRec').onclick=async()=>{const btn=$('#galRec');if(recMR){recMR.stop();return;}
if(!navigator.mediaDevices||!window.MediaRecorder){toast('Этот браузер не умеет записывать звук',4000);return;}
let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){toast('Нет доступа к микрофону. Разрешите его в настройках сайта.',5000);return;}
const chunks=[],mr=new MediaRecorder(st),t0=Date.now();recMR=mr;
const tm=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);btn.textContent='■ Стоп '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=360)mr.stop();},500);
mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
mr.onstop=()=>{clearInterval(tm);st.getTracks().forEach(x=>x.stop());recMR=null;btn.textContent='● Записать голос';const type=mr.mimeType||'audio/webm',d=new Date(),P=n=>String(n).padStart(2,'0'),ext=type.includes('ogg')?'ogg':type.includes('mp4')?'m4a':'webm';feedFile(new File([new Blob(chunks,{type})],'Голос '+P(d.getDate())+'.'+P(d.getMonth()+1)+'.'+d.getFullYear()+' '+P(d.getHours())+'-'+P(d.getMinutes())+'.'+ext,{type}));toast('Запись добавлена в «Фото и документы». Нажмите «Сохранить».',5000);};
mr.start();btn.textContent='■ Стоп 0:00';};
$('#dlg').addEventListener('close',()=>{if(recMR)recMR.stop();});
window.__feedFile=feedFile;

/* ===== v3.0: анкета для родственника ===== */
function __anketa(){const D=JSON.parse(document.getElementById('d').textContent),A=D.about,R=document.getElementById('app');
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]);
const f=(id,label,val,ph)=>'<label>'+label+'<input id="'+id+'" value="'+esc(val)+'" placeholder="'+esc(ph||'')+'"></label>';
const kn=(t,a)=>a&&a.length?'<p class="kn">'+t+': '+esc(a.join('; '))+'</p>':'';
R.innerHTML='<h1>Анкета'+(D.tree?' · '+esc(D.tree):'')+'</h1><p>Здравствуйте! Пожалуйста, проверьте данные о себе и добавьте то, чего не хватает. Можно заполнять не всё: пустые поля пропустите. Даты пишите в виде 12.05.1950, 05.1950 или 1950. В конце нажмите «Сохранить ответ» и пришлите получившийся файл тому, кто вам его отправил.</p>'+
'<h2>О себе</h2><div class="g">'+f('last','Фамилия',A.last)+f('first','Имя',A.first)+f('middle','Отчество',A.middle)+f('maiden','Девичья фамилия',A.maiden)+f('birth','Дата рождения',A.birth,'ДД.ММ.ГГГГ')+f('place','Место рождения',A.place)+f('death','Дата смерти (если нет в живых)',A.death)+f('deathPlace','Место смерти',A.deathPlace)+'</div>'+
'<label>Что вы помните: рассказы, события, интересные факты<textarea id="notes" rows="6"></textarea></label>'+
'<h2>Родители</h2>'+kn('Уже известно',D.known.parents)+'<div id="par"></div>'+
'<h2>Супруг(а)</h2>'+kn('Уже известно',D.known.spouses)+'<div id="sp"></div><button type="button" id="aSp">+ ещё один</button>'+
'<h2>Дети</h2>'+kn('Уже известно',D.known.children)+'<p class="kn">Укажите только тех, кого ещё нет в списке выше.</p><div id="ch"></div><button type="button" id="aCh">+ ещё один</button>'+
'<h2>Кто заполнял</h2><div class="g">'+f('from','Ваше имя','')+'</div><p><button type="button" id="save" class="b">Сохранить ответ в файл</button></p><p id="msg"></p>';
const row=(box,wed)=>{const d=document.createElement('div');d.className='r';d.innerHTML='<input class="fio" placeholder="Фамилия Имя Отчество"><input class="bd" placeholder="Дата рождения">'+(wed?'<input class="wd" placeholder="Дата свадьбы">':'');document.getElementById(box).appendChild(d);};
row('par');row('par');row('sp',1);row('ch');row('ch');row('ch');
document.getElementById('aSp').onclick=()=>row('sp',1);document.getElementById('aCh').onclick=()=>row('ch');
const rows=(box)=>[...document.querySelectorAll('#'+box+' .r')].map(d=>({fio:d.querySelector('.fio').value.trim(),birth:d.querySelector('.bd').value.trim(),wedding:d.querySelector('.wd')?d.querySelector('.wd').value.trim():''})).filter(x=>x.fio);
document.getElementById('save').onclick=()=>{const v=id=>document.getElementById(id).value.trim();
const out={format:'family-tree-anketa',v:1,uid:D.uid,tree:D.tree,from:v('from'),date:new Date().toISOString(),about:{last:v('last'),first:v('first'),middle:v('middle'),maiden:v('maiden'),birth:v('birth'),place:v('place'),death:v('death'),deathPlace:v('deathPlace'),notes:v('notes')},parents:rows('par'),spouses:rows('sp'),children:rows('ch')};
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,1)],{type:'application/json'}));a.download='anketa-'+(out.about.last||'')+'-'+(out.about.first||'')+'.json';a.click();document.getElementById('msg').textContent='Файл сохранён: '+a.download+'. Отправьте его обратно.';};}
function makeAnketaHtml(pid){const p=people.get(pid),nm=ids=>[...new Set(ids)].map(i=>people.get(i)).filter(Boolean).map(q=>fullName(q)+(q.birth?' ('+q.birth.slice(0,4)+')':''));
const data={format:'family-tree-anketa',v:1,uid:p.uid,tree:treeName||'',about:{last:p.last||'',first:p.first||'',middle:p.middle||'',maiden:p.maiden||'',birth:fdp(p,'birth'),place:p.place||'',death:fdp(p,'death'),deathPlace:p.deathPlace||''},known:{parents:nm(parentsOf(p.id)),spouses:nm(spousesOf(p.id)),children:nm(rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b))}};
const css='body{font-family:Segoe UI,Arial,sans-serif;max-width:720px;margin:0 auto;padding:14px;background:#f6f3ec;color:#222;line-height:1.45}h1{font-size:24px}h2{font-size:18px;margin:22px 0 6px;border-bottom:1px solid #cbb}label{display:block;font-size:14px;margin:6px 0}input,textarea{display:block;width:100%;box-sizing:border-box;padding:8px;font:inherit;border:1px solid #aaa;border-radius:6px;margin-top:3px}.g{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.r{display:grid;grid-template-columns:2fr 1fr 1fr;gap:6px;margin:4px 0}.r input{margin:0}.kn{font-size:13px;opacity:.8;margin:2px 0}button{padding:8px 14px;border:1px solid #888;border-radius:6px;background:#fff;cursor:pointer;font:inherit}.b{background:#2f6f4f;color:#fff;border-color:#2f6f4f;font-size:16px}@media(max-width:560px){.g,.r{grid-template-columns:1fr}}';
return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Анкета</title><style>'+css+'</style></head><body><div id="app"></div><script id="d" type="application/json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</'+'script><script>('+__anketa.toString()+')();</'+'script></body></html>';}
function anketaCreate(){const d=mkDlg('qadlg','Анкета для родственника',560),B=d.querySelector('.v27b');
B.innerHTML='<p class="v27n">Программа создаст маленький файл-анкету. Отправьте его родственнику (в мессенджере или почте): он откроет файл в браузере на телефоне или компьютере, заполнит и вернёт ответ. Ответ вы загрузите через «Импорт анкеты…».</p><div class="v27row"><select id="qaP" class="v27in" style="flex:1 1 260px"></select><button type="button" id="qaGo" class="v27btn">Создать файл</button></div>';
const s=B.querySelector('#qaP');for(const p of sortedPeople()){const o=document.createElement('option');o.value=p.id;o.textContent=lbl(p);s.appendChild(o);}if(sel&&people.has(sel))s.value=sel;
B.querySelector('#qaGo').onclick=()=>{const p=people.get(+s.value);if(!p)return;download('anketa-'+safeName(fullName(p))+'.html',new Blob([makeAnketaHtml(p.id)],{type:'text/html'}));toast('Файл анкеты создан. Отправьте его родственнику.',5000);d.close();};}
async function anketaImport(f){let Rr=null;try{Rr=JSON.parse(await f.text());}catch(e){}
if(!Rr||Rr.format!=='family-tree-anketa'){toast('Это не файл ответа на анкету',4000);return;}
const me=[...people.values()].find(p=>p.uid===Rr.uid);if(!me){toast('Анкета относится к человеку, которого нет в этом древе',6000);return;}
const A=Rr.about||{},items=[],nrm=s=>(s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim(),from=Rr.from?' ('+Rr.from+')':'';
const LB={last:'фамилия',first:'имя',middle:'отчество',maiden:'девичья фамилия',place:'место рождения',deathPlace:'место смерти'};
for(const k of Object.keys(LB)){const nv=(A[k]||'').trim(),cur=me[k]||'';if(nv&&nv!==cur)items.push({t:'Изменить «'+LB[k]+'»: '+(cur||'пусто')+' → '+nv,on:true,own:o=>{o[k]=nv;}});}
for(const[k,lab]of[['birth','дату рождения'],['death','дату смерти']]){const raw=(A[k]||'').trim();if(!raw)continue;const nv=parseDate(raw);if(nv===null){items.push({t:'Не распознана дата ('+lab+'): «'+raw+'», пропущена',on:false,own:null});continue;}if(nv!==(me[k]||''))items.push({t:'Изменить '+lab+': '+(fmtDate(me[k])||'пусто')+' → '+fmtDate(nv),on:true,own:o=>{o[k]=nv;}});}
const nt=(A.notes||'').trim();if(nt&&!(me.notes||'').includes(nt))items.push({t:'Добавить в заметки: «'+(nt.length>90?nt.slice(0,90)+'…':nt)+'»',on:true,own:o=>{o.notes=(o.notes?o.notes+'\n\n':'')+'Со слов'+from+': '+nt;}});
const exist=ids=>new Set([...new Set(ids)].map(i=>people.get(i)).filter(Boolean).map(q=>nrm(q.last+' '+q.first)));
const eP=exist(parentsOf(me.id)),eS=exist(spousesOf(me.id)),eC=exist(rels.filter(r=>r.kind==='parent'&&r.a===me.id).map(r=>r.b));
const mkP=(fio,birth)=>{const w=fio.trim().split(/\s+/),b=parseDate(birth||'');return blank({last:w[0]||'',first:w[1]||'',middle:w.slice(2).join(' '),birth:b||''});};
const rel=(list,ex,kind,lab)=>{for(const x of list||[]){if(!x.fio)continue;const q=mkP(x.fio,x.birth);if(ex.has(nrm(q.last+' '+q.first)))continue;items.push({t:'Добавить '+lab+': '+x.fio+(x.birth?' (р. '+x.birth+')':'')+(x.wedding?', свадьба '+x.wedding:''),on:true,add:{kind,q,wed:parseDate(x.wedding||'')}});}};
rel(Rr.parents,eP,'parent','родителя');rel(Rr.spouses,eS,'spouse','супруга(у)');rel(Rr.children,eC,'child','ребёнка');
const d=mkDlg('qidlg','Ответ на анкету: '+fullName(me),660),B=d.querySelector('.v27b');
B.innerHTML='<p class="v27n">Отметьте, что применить. Перед применением можно отменить кнопкой ↶.'+(Rr.from?' Заполнял(а): '+esc(Rr.from)+'.':'')+'</p>';
if(!items.length){B.innerHTML+='<p>Новых сведений нет: всё уже есть в древе.</p>';return;}
items.forEach((it,i)=>{const lb=document.createElement('label');lb.style.cssText='display:flex;gap:8px;margin:5px 0;align-items:flex-start';const c=document.createElement('input');c.type='checkbox';c.checked=it.on;c.disabled=!it.own&&!it.add;c.onchange=()=>{it.on=c.checked;};const s=document.createElement('span');s.textContent=it.t;lb.append(c,s);B.appendChild(lb);});
const ok=document.createElement('button');ok.type='button';ok.textContent='Применить выбранное';
ok.onclick=async()=>{if(RO){toast('Режим просмотра: изменения отключены',3000);return;}ok.disabled=true;pushUndo();let n=0;const o={...people.get(me.id)};let own=false;
for(const it of items)if(it.on&&it.own){it.own(o);own=true;n++;}if(own)await savePerson(o);
const sp0=spousesOf(me.id).slice();
for(const it of items)if(it.on&&it.add){const{kind,q,wed}=it.add,m=people.get(me.id),dy=kind==='parent'?-(CH+GY):kind==='child'?CH+GY:0,dx=kind==='spouse'?CW+GX:(kind==='parent'?(CW+GX)*(n%2):0);[q.x,q.y]=freeSpot(m.x+dx,m.y+dy);const s=await savePerson(q);
if(kind==='parent')await addRel(s.id,me.id,'parent');else if(kind==='child'){await addRel(me.id,s.id,'parent');if(sp0.length===1)await addRel(sp0[0],s.id,'parent');}else{await addRel(me.id,s.id,'spouse');const r=spouseRel(me.id,s.id);if(r&&wed){r.start=wed;await tx('rels','readwrite',st=>st.put(r));}}n++;}
draw();renderInfo();toast('Применено изменений: '+n,4000);d.close();};
d.querySelector('.ft').prepend(ok);}
window.__v3.anketaImport=anketaImport;window.__v3.makeAnketaHtml=makeAnketaHtml;
if(document.getElementById('bTags')){after('bTags',mkItem('bQa27','✉︎','Анкета для родственника…','Создать файл-анкету, который родственник заполнит сам'),anketaCreate);after('bQa27',mkItem('bQi27','⇩︎','Импорт анкеты…','Загрузить заполненную анкету и добавить сведения в древо'),()=>pickFile('.json,application/json',anketaImport));}
/* ===== v3.0: календарь на год ===== */

/* ===== v3.1: оформление календаря: иллюстрации месяцев ===== */
const CAL_TH=[{ac:'#2b4c7e',bg:'#f5f9ff'},{ac:'#4a6fa5',bg:'#f7f9fd'},{ac:'#4f8a73',bg:'#f6faf7'},{ac:'#c2557f',bg:'#fff8fa'},{ac:'#3f8f4a',bg:'#f7fcf5'},{ac:'#2f9a5c',bg:'#f6fcf7'},{ac:'#b57d00',bg:'#fffbf0'},{ac:'#c4571a',bg:'#fff8f2'},{ac:'#a86a14',bg:'#fffaf1'},{ac:'#a43e1f',bg:'#fff7f3'},{ac:'#5f6b73',bg:'#f7f8f9'},{ac:'#1f5a3a',bg:'#f6fbf7'}];
function calRng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function calBanner(g,mo,X,Y,W,H){const R=calRng(mo*7919+101),rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();g.translate(X,Y);
const sky=(...c)=>{const q=g.createLinearGradient(0,0,0,H);c.forEach((x,i)=>q.addColorStop(i/(c.length-1),x));g.fillStyle=q;g.fillRect(0,0,W,H);};
const hill=(col,base,amp,fr,ph)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8)g.lineTo(x,base+amp*Math.sin(x*fr+ph)+amp*.5*Math.sin(x*fr*2.3+ph*1.7));g.lineTo(W,H);g.closePath();g.fill();};
const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
const sun=(x,y,r,col,glow)=>{const q=g.createRadialGradient(x,y,r*.6,x,y,r*4);q.addColorStop(0,glow||'rgba(255,240,170,.55)');q.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=q;g.fillRect(x-r*4,y-r*4,r*8,r*8);disc(x,y,r,col);};
const cloud=(x,y,s,a)=>{g.fillStyle='rgba(255,255,255,'+(a||.85)+')';for(const[dx,dy,r]of[[0,0,26],[28,-10,32],[62,0,28],[34,8,30],[-20,8,20],[88,8,18]]){g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill();}};
const stars=(n,ymax)=>{for(let i=0;i<n;i++){const x=rr(0,W),y=rr(0,ymax),s=rr(.6,2);g.fillStyle='rgba(255,255,230,'+rr(.5,1)+')';g.beginPath();g.arc(x,y,s,0,7);g.fill();if(i%9===0){g.strokeStyle='rgba(255,255,230,.7)';g.lineWidth=1;g.beginPath();g.moveTo(x-6,y);g.lineTo(x+6,y);g.moveTo(x,y-6);g.lineTo(x,y+6);g.stroke();}}};
const snow=(n,mx)=>{for(let i=0;i<n;i++){g.fillStyle='rgba(255,255,255,'+rr(.55,.95)+')';g.beginPath();g.arc(rr(0,W),rr(0,H),rr(1,mx||3.2),0,7);g.fill();}};
const pine=(x,b,h,col,sn)=>{g.fillStyle='#4a3524';g.fillRect(x-h*.04,b-h*.12,h*.08,h*.14);const t=4;for(let i=0;i<t;i++){const yb=b-h*.08-i*h*.2,w=h*(.36-i*.065),yt=yb-h*.34;g.fillStyle=col;g.beginPath();g.moveTo(x-w,yb);g.lineTo(x+w,yb);g.lineTo(x,yt);g.closePath();g.fill();if(sn){g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.moveTo(x-w*.62,yb-h*.13);g.lineTo(x+w*.62,yb-h*.13);g.lineTo(x,yt);g.closePath();g.fill();}}};
const leafTree=(x,b,h,cols)=>{g.fillStyle='#5a3d28';g.fillRect(x-h*.035,b-h*.45,h*.07,h*.47);for(let i=0;i<9;i++){g.fillStyle=pick(cols);g.beginPath();g.arc(x+rr(-.3,.3)*h,b-h*rr(.5,.95),h*rr(.14,.24),0,7);g.fill();}};
const bare=(x,b,h,col)=>{g.strokeStyle=col;g.lineCap='round';const br=(x0,y0,len,ang,d)=>{if(d===0||len<4)return;const x1=x0+Math.cos(ang)*len,y1=y0+Math.sin(ang)*len;g.lineWidth=Math.max(1,d*1.3);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();br(x1,y1,len*rr(.62,.78),ang-rr(.25,.5),d-1);br(x1,y1,len*rr(.62,.78),ang+rr(.25,.5),d-1);};br(x,b,h*.28,-Math.PI/2,7);};
const tulip=(x,y,s,col)=>{g.strokeStyle='#3b8f3c';g.lineWidth=2.4*s;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-26*s);g.stroke();g.fillStyle='#4fa24a';g.beginPath();g.ellipse(x+5*s,y-9*s,3*s,10*s,.5,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(x,y-33*s,8*s,11*s,0,0,7);g.fill();g.beginPath();g.moveTo(x-8*s,y-36*s);g.lineTo(x-4*s,y-47*s);g.lineTo(x,y-38*s);g.lineTo(x+4*s,y-47*s);g.lineTo(x+8*s,y-36*s);g.closePath();g.fill();};
const daisy=(x,y,r,col)=>{g.strokeStyle='#3b8f3c';g.lineWidth=2;g.beginPath();g.moveTo(x,y+r*2.4);g.lineTo(x,y);g.stroke();g.fillStyle=col||'#fff';for(let i=0;i<11;i++){const a=i*Math.PI*2/11;g.beginPath();g.ellipse(x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9,r*.55,r*.24,a,0,7);g.fill();}disc(x,y,r*.42,'#f4c20d');};
const sunf=(x,y,r,dark)=>{g.strokeStyle=dark||'#3f7a2e';g.lineWidth=r*.16;g.beginPath();g.moveTo(x,y);g.lineTo(x+r*.2,y+r*3.4);g.stroke();for(let k=0;k<2;k++)for(let i=0;i<16;i++){const a=i*Math.PI*2/16+k*.2;g.fillStyle=k?'#ffc61a':'#f0a500';g.beginPath();g.ellipse(x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.95,r*.5,r*.2,a,0,7);g.fill();}disc(x,y,r*.62,'#5a3a14');disc(x,y,r*.4,'#3e2a10');};
const drop=(x,y,s)=>{g.strokeStyle='#4f9a4a';g.lineWidth=2*s;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+4*s,y-18*s,x+2*s,y-28*s);g.stroke();g.fillStyle='#fff';g.strokeStyle='#cfe3d8';g.lineWidth=1;g.beginPath();g.moveTo(x+2*s,y-28*s);g.quadraticCurveTo(x-8*s,y-34*s,x-3*s,y-50*s+14*s);g.quadraticCurveTo(x+2*s,y-18*s,x+2*s,y-28*s);g.fill();g.beginPath();g.ellipse(x+2*s,y-22*s,6*s,10*s,0,0,7);g.fill();g.stroke();};
const blossom=(x,b,h,cols)=>{g.strokeStyle='#5a3d28';g.lineCap='round';g.lineWidth=h*.07;g.beginPath();g.moveTo(x,b);g.lineTo(x+h*.02,b-h*.5);g.stroke();for(const[a,l]of[[-.9,.34],[-.4,.4],[.5,.38],[1,.3]]){g.lineWidth=h*.035;g.beginPath();g.moveTo(x+h*.02,b-h*.4);g.lineTo(x+h*.02+Math.sin(a)*h*l,b-h*.4-Math.cos(a)*h*l);g.stroke();}
for(let i=0;i<150;i++){const a=rr(0,6.28),d=Math.sqrt(R())*h*.36;g.fillStyle=pick(cols)+'cc';g.beginPath();g.arc(x+Math.cos(a)*d*1.25,b-h*.7+Math.sin(a)*d*.8,rr(4,11),0,7);g.fill();}};
const petals=(n,cols)=>{for(let i=0;i<n;i++){g.fillStyle=pick(cols);g.beginPath();g.ellipse(rr(0,W),rr(0,H),rr(3,6),rr(1.6,3),rr(0,3),0,7);g.fill();}};
const leaves=(n,cols)=>{for(let i=0;i<n;i++){g.save();g.translate(rr(0,W),rr(0,H));g.rotate(rr(0,6.28));g.fillStyle=pick(cols);g.beginPath();g.ellipse(0,0,rr(6,11),rr(3,5.5),0,0,7);g.fill();g.restore();}};
const birds=(n,x0,y0,col)=>{g.strokeStyle=col||'#333';g.lineWidth=2;g.lineCap='round';for(let i=0;i<n;i++){const x=x0+i*rr(26,40)+rr(-8,8),y=y0+Math.abs(i-n/2)*9+rr(-5,5);g.beginPath();g.moveTo(x-9,y-3);g.quadraticCurveTo(x-4,y-9,x,y);g.quadraticCurveTo(x+4,y-9,x+9,y-3);g.stroke();}};
const fog=(y,a)=>{const q=g.createLinearGradient(0,y-60,0,y+60);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,'+a+')');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,y-60,W,120);};
const butterfly=(x,y,c)=>{g.fillStyle=c;for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*7,y-4,8,5.5,s*-.5,0,7);g.fill();g.beginPath();g.ellipse(x+s*5,y+5,6,4,s*.5,0,7);g.fill();}g.fillStyle='#333';g.fillRect(x-1,y-8,2,16);};
const xmas=(x,b,h)=>{g.fillStyle='#5a3d28';g.fillRect(x-h*.04,b-h*.1,h*.08,h*.12);for(let i=0;i<5;i++){const yb=b-h*.08-i*h*.17,w=h*(.38-i*.062);g.fillStyle=i%2?'#1f6b3d':'#18583a';g.beginPath();g.moveTo(x-w,yb);g.lineTo(x+w,yb);g.lineTo(x,yb-h*.3);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.moveTo(x-w*.9,yb-h*.02);g.quadraticCurveTo(x,yb+h*.04,x+w*.9,yb-h*.02);g.lineTo(x+w*.82,yb);g.quadraticCurveTo(x,yb+h*.06,x-w*.82,yb);g.closePath();g.fill();}
for(let i=0;i<34;i++){const lvl=Math.floor(R()*5),yb=b-h*.08-lvl*.17*h-R()*h*.2,w=h*(.38-lvl*.062)*(1-(b-h*.08-yb)/(h*.9));g.fillStyle=pick(['#ff4d4d','#ffd84a','#5ec8ff','#ff8cd0','#fff']);g.beginPath();g.arc(x+rr(-.8,.8)*Math.max(8,w*.7),yb,3.4,0,7);g.fill();}
const ty=b-h*.08-4*.17*h-h*.3;g.fillStyle='#ffd84a';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?h*.035:h*.08;g.lineTo(x+Math.cos(a)*r,ty+Math.sin(a)*r);}g.closePath();g.fill();
for(const[dx,c]of[[-h*.3,'#d33'],[h*.24,'#2a7fd4'],[h*.4,'#e8a21a']]){g.fillStyle=c;g.fillRect(x+dx,b-h*.07,h*.14,h*.09);g.fillStyle='#fff';g.fillRect(x+dx+h*.06,b-h*.07,h*.025,h*.09);}};
switch(mo){
case 0:sky('#0b1d3a','#2c4d7c','#5d83b3');stars(70,H*.55);sun(940,70,34,'#fff6d6','rgba(255,246,214,.35)');hill('#d6e2f0',H*.6,16,.006,1);hill('#f1f6fb',H*.72,13,.009,2.5);for(let i=0;i<13;i++)pine(40+i*rr(80,96),H*.9+rr(-6,8),rr(95,150),'#1e4d45',1);snow(130);break;
case 1:sky('#6f97cc','#cdd9ee','#f5d8e2');sun(250,H*.58,46,'#fff0c0','rgba(255,225,190,.5)');hill('#e3ecf7',H*.64,14,.007,.4);hill('#f8fbff',H*.76,12,.01,2);for(let i=0;i<12;i++)pine(60+i*rr(88,104),H*.92+rr(-8,6),rr(90,140),'#2d5d58',1);snow(70,2.6);break;
case 2:sky('#8fc8ec','#e7f4fc');sun(1000,80,42,'#ffe27a');cloud(260,70,1,.9);cloud(620,48,.8,.8);hill('#c7d6b0',H*.6,15,.006,.6);hill('#9dbb7e',H*.74,12,.008,2);for(let i=0;i<7;i++){g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(rr(40,W-40),H*rr(.7,.9),rr(40,90),rr(5,10),0,0,7);g.fill();}for(let i=0;i<26;i++)drop(30+i*rr(40,50),H*rr(.86,.98),rr(.8,1.15));birds(4,300,110);break;
case 3:sky('#86cdf3','#e9f7ff');sun(140,70,38,'#ffeb8a');cloud(420,60,1,.9);cloud(840,86,.9,.85);hill('#a6d98c',H*.58,14,.006,.2);hill('#73bd6c',H*.72,12,.008,1.7);hill('#4fa055',H*.84,9,.012,3);blossom(850,H*.9,250,['#ffb7d1','#ff9ebf','#ffd3e2']);blossom(320,H*.92,190,['#ffc4da','#ffa9c8','#ffe0ea']);petals(60,['#ffc4da','#ffb0cc','#fff']);for(let i=0;i<30;i++)daisy(20+i*rr(36,42),H*rr(.9,.99),rr(5,7),pick(['#fff','#ffe6f0']));break;
case 4:sky('#62bcf0','#def2ff');sun(1060,70,42,'#ffe45c');cloud(200,70,1.1,.9);cloud(560,50,.8,.85);cloud(820,100,.7,.8);hill('#92d67c',H*.6,13,.006,.9);hill('#5fc066',H*.74,11,.009,.2);hill('#3fa354',H*.86,9,.012,2.5);blossom(300,H*.88,220,['#ffffff','#fff1f5','#ffe0ea']);for(let i=0;i<30;i++)tulip(18+i*rr(36,42),H*rr(.92,1.02),rr(.9,1.25),pick(['#e8363d','#ffcc1d','#ff7aa8','#ff8a1f','#c85bd0']));butterfly(640,120,'#ff9f43');butterfly(780,170,'#74b9ff');butterfly(480,90,'#ff7aa8');break;
case 5:sky('#4fb2ec','#e3f5ff');sun(600,62,50,'#fff06a');cloud(170,80,1.1,.92);cloud(440,50,.8,.85);cloud(860,80,1,.9);hill('#86d172',H*.62,12,.006,1);hill('#58b85a',H*.76,10,.009,3);hill('#3c9d4b',H*.88,8,.013,.5);for(let i=0;i<34;i++)daisy(14+i*rr(32,38),H*rr(.84,.94),rr(7,10));for(let i=0;i<10;i++)tulip(rr(30,W-30),H*rr(.96,1.03),1,'#e32c2c');birds(5,720,110);butterfly(300,150,'#ffd166');break;
case 6:sky('#2b86d8','#aed9ff','#e9f6ff');sun(900,72,56,'#ffd93d','rgba(255,225,100,.55)');cloud(180,70,1.2,.9);cloud(520,48,.9,.85);hill('#e8c357',H*.58,12,.005,.3);hill('#d9a62c',H*.7,10,.008,2);hill('#c78d14',H*.8,9,.011,4);g.strokeStyle='#b9810f';g.lineWidth=2;for(let i=0;i<230;i++){const x=rr(0,W),y=H*rr(.78,1.02),h2=rr(40,80);g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-3,3),y-h2);g.stroke();g.fillStyle='#e9b52d';g.beginPath();g.ellipse(x+rr(-3,3),y-h2-6,2.8,9,0,0,7);g.fill();}for(let i=0;i<6;i++)sunf(70+i*rr(170,210),H*rr(.68,.8),rr(24,34));break;
case 7:sky('#3a2766','#c0507a','#f59a3c');sun(780,H*.6,62,'#ffd27a','rgba(255,190,90,.6)');cloud(220,70,1,.35);cloud(960,50,.8,.3);hill('#7a3f5c',H*.62,14,.006,1.2);hill('#4a2646',H*.76,12,.009,2.2);hill('#2c1736',H*.88,9,.012,.7);for(let i=0;i<9;i++)sunf(40+i*rr(120,150),H*rr(.72,.84),rr(22,32),'#1f1226');birds(6,300,100,'#2c1736');break;
case 8:sky('#a9d0ea','#fdf0cf');sun(200,80,38,'#fff0b0');cloud(520,60,1,.8);cloud(900,90,.8,.75);hill('#e3cf8b',H*.6,13,.006,.5);hill('#c4a54f',H*.74,11,.009,2);hill('#9a8232',H*.86,9,.012,.3);for(let i=0;i<11;i++)leafTree(30+i*rr(100,118),H*rr(.84,.97),rr(100,170),['#e3a72f','#d9822b','#b9552a','#9aa23a','#f1c40f']);leaves(55,['#e3a72f','#d9822b','#b9552a','#f1c40f']);birds(7,640,70,'#4a4a4a');break;
case 9:sky('#9eabb5','#e9dccb');hill('#b98253',H*.58,14,.006,.8);hill('#92552f',H*.72,12,.009,2.4);hill('#5f3721',H*.86,9,.012,1);for(let i=0;i<10;i++)leafTree(30+i*rr(108,126),H*rr(.84,.97),rr(110,180),['#c0392b','#e0701f','#d9a21b','#8c2f1c','#a93226']);fog(H*.66,.5);leaves(80,['#c0392b','#e0701f','#d9a21b','#8c2f1c']);break;
case 10:sky('#6f7c85','#cfd2d0');hill('#9a9d93',H*.6,13,.006,.3);hill('#767971',H*.74,11,.009,1.9);hill('#4e504a',H*.87,9,.012,2.7);for(let i=0;i<9;i++)bare(40+i*rr(115,140),H*rr(.85,.98),rr(150,220),'#2e2f2c');fog(H*.7,.3);birds(9,160,60,'#2e2f2c');birds(7,760,90,'#2e2f2c');snow(45,2.2);break;
default:sky('#06122e','#1a3a6e','#2f5b92');stars(90,H*.6);sun(180,66,32,'#fff6d6','rgba(255,246,214,.35)');hill('#c8d6e8',H*.66,14,.006,.5);hill('#f4f8fc',H*.78,11,.009,2);for(let i=0;i<8;i++)pine(30+i*rr(75,95),H*.93+rr(-6,6),rr(80,115),'#183f3a',1);for(let i=0;i<5;i++)pine(W-60-i*rr(70,90)+(i>1?-150:0),H*.93,rr(80,110),'#183f3a',1);xmas(W*.62,H*.95,250);snow(150);}
g.restore();}

async function makeCalendar(year,raw){const W=1240,H=1754,M=80,MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],DN=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],evs=[];
const sh=p=>(p.first||'')+(p.last?' '+p.last:'');const full=/^(\d{4})-(\d{2})-(\d{2})$/;
for(const p of people.values()){let m=p.birthQ?null:full.exec(p.birth||'');if(m&&year>=+m[1])evs.push({m:+m[2]-1,d:+m[3],k:isDead(p)?'bm':'b',t:sh(p),n:year-+m[1]});m=p.deathQ?null:full.exec(p.death||'');if(m&&year>+m[1])evs.push({m:+m[2]-1,d:+m[3],k:'d',t:sh(p),n:year-+m[1]});}
for(const r of rels){if(r.kind!=='spouse'||r.end||(r.status||'married')!=='married')continue;const m=full.exec(r.start||''),a=people.get(r.a),b=people.get(r.b);if(m&&a&&b&&year>+m[1])evs.push({m:+m[2]-1,d:+m[3],k:'w',t:(a.first||'')+' и '+(b.first||'')+(a.last?' '+a.last:''),n:year-+m[1]});}
const PFX={b:'ДР ',bm:'ДР† ',d:'† ',w:'♥ '},COL={b:'#a23b00',bm:'#6b5a3c',d:'#444',w:'#a01c5a'},fit=(g,t,w)=>{if(g.measureText(t).width<=w)return t;while(t.length>1&&g.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…';};
const pages=[];
for(let mo=0;mo<12;mo++){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const TH=CAL_TH[mo];g.fillStyle=TH.bg;g.fillRect(0,0,W,H);calBanner(g,mo,30,30,W-60,300);
g.fillStyle=TH.ac+'e6';g.beginPath();g.moveTo(30,226);g.lineTo(700,226);g.quadraticCurveTo(730,226,730,256);g.lineTo(730,330);g.lineTo(30,330);g.closePath();g.fill();
g.textAlign='left';g.fillStyle='#fff';g.font='bold 66px Georgia,serif';g.fillText(MN[mo],64,292);g.font='25px Georgia,serif';g.fillStyle='rgba(255,255,255,.92)';g.fillText(String(year)+(treeName?' · '+treeName:' · семейный календарь'),66,320);
g.strokeStyle=TH.ac;g.lineWidth=6;g.strokeRect(30,30,W-60,H-60);
const cw=(W-2*M)/7,top=410,rh=134,first=new Date(year,mo,1),off=(first.getDay()+6)%7,dim=new Date(year,mo+1,0).getDate();
g.font='bold 22px Segoe UI,Arial';g.textAlign='center';DN.forEach((n,i)=>{g.fillStyle=i>4?'#b33':TH.ac;g.fillText(n,M+cw*i+cw/2,top-12);});
const byDay=new Map();for(const e of evs)if(e.m===mo){if(!byDay.has(e.d))byDay.set(e.d,[]);byDay.get(e.d).push(e);}
g.strokeStyle=TH.ac+'55';g.lineWidth=1;
for(let d=1;d<=dim;d++){const i=off+d-1,col=i%7,row=Math.floor(i/7),x=M+col*cw,y=top+row*rh;if(byDay.get(d)){g.fillStyle='rgba(200,120,40,.10)';g.fillRect(x+1,y+1,cw-2,rh-2);}g.strokeRect(x,y,cw,rh);g.textAlign='left';g.font='bold 22px Segoe UI,Arial';g.fillStyle=col>4?'#b33':'#333';g.fillText(String(d),x+6,y+24);
const l=byDay.get(d)||[];g.font='14px Segoe UI,Arial';l.slice(0,5).forEach((e,j)=>{g.fillStyle=COL[e.k];g.fillText(fit(g,PFX[e.k]+e.t,cw-10),x+5,y+44+j*20);});if(l.length>5){g.fillStyle='#666';g.fillText('и ещё '+(l.length-5),x+5,y+44+5*20);}}
let y=top+6*rh+46;g.textAlign='left';g.fillStyle=TH.ac;g.font='bold 26px Georgia,serif';g.fillText('Даты месяца',M,y);y+=14;g.font='20px Segoe UI,Arial';
const days=[...byDay.keys()].sort((a,b)=>a-b);if(!days.length){g.fillStyle='#777';g.fillText('В этом месяце памятных дат нет.',M,y+30);}
outer:for(const d of days){const line=d+' '+MON[mo]+': '+byDay.get(d).map(e=>(e.k==='b'?'день рождения ':e.k==='bm'?'день рождения (память) ':e.k==='d'?'день памяти ':'годовщина свадьбы ')+e.t+' ('+e.n+')').join('; ');
for(const ln of wrapG(g,line,W-2*M)){y+=28;if(y>H-70)break outer;g.fillStyle='#222';g.fillText(ln,M,y);}y+=6;}
pages.push(c);}
if(raw)return pages;const out=[];for(const c of pages)out.push({jpg:await jpgBytes(c),w:W,h:H});return pdfFromJpegs(out);}
async function calendarStart(){const now=new Date(),def=now.getMonth()>=9?now.getFullYear()+1:now.getFullYear(),v=await askInput('Календарь на какой год?',String(def),{inputmode:'numeric',ok:'Создать'});if(!v)return;const y=+v;if(!(y>1900&&y<2200)){toast('Неверный год',3000);return;}
toast('Готовлю календарь…',60000);try{const b=await makeCalendar(y);download('family-calendar-'+y+'.pdf',b);toast('Календарь на '+y+' год сохранён (12 страниц A4)',5000);}catch(e){toast('Не удалось собрать календарь: '+e.message,6000);}}
window.__v3.makeCalendar=makeCalendar;
if(document.getElementById('bBday'))after('bBday',mkItem('bCal27','▦︎','Календарь на год (PDF)','Стенной календарь: 12 страниц с днями рождения, памятью и годовщинами'),calendarStart);
/* ===== v3.0: карта мест ===== */
const GEO_KEY='geoCache27',geoGet=()=>{try{return JSON.parse(localStorage.getItem(GEO_KEY)||'{}');}catch(e){return{};}};
async function geocode(q){const c=geoGet();if(q in c)return c[q];const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=ru&q='+encodeURIComponent(q)),j=await r.json(),v=j&&j[0]?[+j[0].lat,+j[0].lon]:null;c[q]=v;try{localStorage.setItem(GEO_KEY,JSON.stringify(c));}catch(e){}return v;}
const tileCache=new Map();
function mapOpen(){const d=mkDlg('mapdlg','Карта мест',980),B=d.querySelector('.v27b');
B.innerHTML='<div class="v27row"><select id="mpP" class="v27in" style="flex:1 1 260px"><option value="">Все люди</option></select><span id="mpSt" class="v27n" style="flex:2 1 260px"></span></div><canvas id="mpC" width="920" height="500" style="width:100%;background:#cfe3ee;border-radius:8px;margin-top:6px;touch-action:none"></canvas><div class="v27row" style="margin-top:4px"><button type="button" id="mpZi" class="v27btn">＋</button><button type="button" id="mpZo" class="v27btn">－</button><button type="button" id="mpFit" class="v27btn v27sec">Показать все</button></div><div id="mpL" class="v27n" style="margin-top:6px"></div><p class="v27n" style="font-size:12px">Координаты ищутся через сервис OpenStreetMap Nominatim и запоминаются в браузере. Нужен интернет. Название места пишите так, чтобы его можно было найти: «Тула», «Москва, Россия».</p>';
const sl=B.querySelector('#mpP'),cvm=B.querySelector('#mpC'),g=cvm.getContext('2d'),st=B.querySelector('#mpSt'),LL=B.querySelector('#mpL');
for(const p of sortedPeople()){const o=document.createElement('option');o.value=p.id;o.textContent=lbl(p);sl.appendChild(o);}
let pts=[],path=[],view={z:3,cx:0,cy:0},drag=null,token=0;
const prj=(lat,lon,z)=>{const n=256*Math.pow(2,z),s=Math.sin(lat*Math.PI/180);return[(lon+180)/360*n,(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n];};
function fit(){if(!pts.length)return;let z=17;const W=cvm.width-120,H=cvm.height-120;for(;z>1;z--){const xs=pts.map(p=>prj(p.ll[0],p.ll[1],z)[0]),ys=pts.map(p=>prj(p.ll[0],p.ll[1],z)[1]);if(Math.max(...xs)-Math.min(...xs)<W&&Math.max(...ys)-Math.min(...ys)<H){view.z=Math.min(z,12);const xs2=pts.map(p=>prj(p.ll[0],p.ll[1],view.z)[0]),ys2=pts.map(p=>prj(p.ll[0],p.ll[1],view.z)[1]);view.cx=(Math.max(...xs2)+Math.min(...xs2))/2;view.cy=(Math.max(...ys2)+Math.min(...ys2))/2;return;}}view.z=2;const c=prj(pts[0].ll[0],pts[0].ll[1],2);view.cx=c[0];view.cy=c[1];}
function draw2(){g.fillStyle='#cfe3ee';g.fillRect(0,0,cvm.width,cvm.height);const z=view.z,n=Math.pow(2,z),x0=view.cx-cvm.width/2,y0=view.cy-cvm.height/2;
for(let tx=Math.floor(x0/256);tx<=Math.floor((x0+cvm.width)/256);tx++)for(let ty=Math.floor(y0/256);ty<=Math.floor((y0+cvm.height)/256);ty++){if(ty<0||ty>=n)continue;const key=z+'/'+(((tx%n)+n)%n)+'/'+ty;let im=tileCache.get(key);if(!im){im=new Image();im.crossOrigin='anonymous';im.onload=()=>{if(d.open)draw2();};im.src='https://tile.openstreetmap.org/'+key+'.png';tileCache.set(key,im);}if(im.complete&&im.naturalWidth)g.drawImage(im,tx*256-x0,ty*256-y0);}
const P=ll=>{const q=prj(ll[0],ll[1],z);return[q[0]-x0,q[1]-y0];};
if(path.length>1){g.strokeStyle='#1c5fb0';g.lineWidth=3;g.setLineDash([8,6]);g.beginPath();path.forEach((ll,i)=>{const q=P(ll);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.stroke();g.setLineDash([]);}
for(const p of pts){const q=P(p.ll),r=9+Math.min(10,p.items.length*2);g.fillStyle='rgba(200,40,40,.85)';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.font='bold 12px Segoe UI,Arial';g.textAlign='center';g.fillText(String(p.items.length),q[0],q[1]+4);g.fillStyle='#111';g.textAlign='left';g.font='13px Segoe UI,Arial';g.strokeStyle='#fffc';g.lineWidth=3;g.strokeText(p.pl,q[0]+r+3,q[1]+4);g.fillText(p.pl,q[0]+r+3,q[1]+4);p._q=q;p._r=r;}
g.fillStyle='#000a';g.font='11px Segoe UI,Arial';g.textAlign='right';g.fillText('© OpenStreetMap contributors',cvm.width-6,cvm.height-6);}
async function load(){const my=++token,pid=sl.value?+sl.value:0,m=new Map(),seq=[];const add=(pl,p,k,date)=>{pl=(pl||'').trim();if(!pl)return;if(!m.has(pl))m.set(pl,[]);m.get(pl).push({p,k});seq.push({pl,date:date||'',k});};
for(const p of people.values()){if(pid&&p.id!==pid)continue;add(p.place,p,'рождение',p.birth||'0000');for(const e of p.events||[])add(e.place,p,e.type||'событие',e.date||'5000');add(p.deathPlace,p,'смерть',p.death||'9998');add(p.burial,p,'захоронение','9999');}
pts=[];path=[];LL.textContent='';if(!m.size){st.textContent='Места не указаны ни в одной карточке.';draw2();return;}
const cache=geoGet(),list=[...m.keys()],todo=list.filter(x=>!(x in cache));let i=0;
for(const pl of list){if(my!==token)return;if(!(pl in geoGet())){st.textContent='Ищу координаты: '+(++i)+' из '+todo.length+'…';try{await geocode(pl);}catch(e){st.textContent='Нет связи с сервисом карт: '+e.message;break;}await new Promise(r=>setTimeout(r,1100));}
const ll=geoGet()[pl];if(ll)pts.push({pl,ll,items:m.get(pl)});}
if(my!==token)return;const gg=geoGet(),miss=list.filter(x=>!gg[x]);st.textContent='Мест на карте: '+pts.length+(miss.length?'. Не найдено: '+miss.slice(0,4).join(', ')+(miss.length>4?'…':''):'');
if(pid)path=seq.sort((a,b)=>String(a.date).localeCompare(String(b.date))).map(s=>gg[s.pl]).filter(Boolean);
fit();draw2();}
cvm.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,mv:0};cvm.setPointerCapture(e.pointerId);});
cvm.addEventListener('pointermove',e=>{if(!drag)return;const k=cvm.width/cvm.clientWidth,dx=(e.clientX-drag.x)*k,dy=(e.clientY-drag.y)*k;drag.mv+=Math.abs(dx)+Math.abs(dy);view.cx-=dx;view.cy-=dy;drag.x=e.clientX;drag.y=e.clientY;draw2();});
cvm.addEventListener('pointerup',e=>{const was=drag;drag=null;if(!was||was.mv>6)return;const r=cvm.getBoundingClientRect(),k=cvm.width/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k,hit=pts.find(p=>p._q&&Math.hypot(p._q[0]-x,p._q[1]-y)<=p._r+3);LL.innerHTML='';if(hit){const b=document.createElement('b');b.textContent=hit.pl;LL.appendChild(b);for(const it of hit.items.slice(0,40)){const dv=document.createElement('div');dv.textContent=fullName(it.p)+' — '+it.k;dv.style.cursor='pointer';dv.onclick=()=>{d.close();centerOn(it.p.id);};LL.appendChild(dv);}}});
cvm.addEventListener('wheel',e=>{e.preventDefault();view.cx*=e.deltaY<0?2:.5;view.cy*=e.deltaY<0?2:.5;view.z=Math.max(1,Math.min(17,view.z+(e.deltaY<0?1:-1)));if(view.z===17||view.z===1){}draw2();},{passive:false});
const zoom=dz=>{const nz=Math.max(1,Math.min(17,view.z+dz));if(nz===view.z)return;const f=Math.pow(2,nz-view.z);view.cx*=f;view.cy*=f;view.z=nz;draw2();};
B.querySelector('#mpZi').onclick=()=>zoom(1);B.querySelector('#mpZo').onclick=()=>zoom(-1);B.querySelector('#mpFit').onclick=()=>{fit();draw2();};sl.onchange=load;load();}
window.__v3.mapOpen=mapOpen;
if(document.getElementById('bPlaces'))after('bPlaces',mkItem('bMap27','⌖︎','Карта мест','Места рождения, смерти и событий точками на карте; путь выбранного человека'),mapOpen);


/* ===== v4.0: приватность живых, размер данных, скорость копий ===== */
const privOn=()=>localStorage.getItem('privHide')==='1';
function isLiving(p){if(isDead(p))return false;const by=+((p.birth||'').slice(0,4));if(by&&new Date().getFullYear()-by>110)return false;return true;}
function maskP(p){return{id:p.id,uid:p.uid,x:p.x,y:p.y,gender:p.gender,last:p.gender==='Ж'?'Живая родственница':'Живой родственник',first:'',middle:'',maiden:'',birth:'',death:'',place:'',deathPlace:'',burial:'',notes:'',photo:'',gallery:[],tags:[],custom:{},events:[],tasks:[],pinned:p.pinned};}
let PSW=null,PD=0;
function privEnter(){if(!privOn())return false;if(PD++===0){PSW=people;people=new Map([...people].map(([id,p])=>[id,isLiving(p)?maskP(p):p]));}return true;}
function privLeave(){if(--PD===0&&PSW){people=PSW;PSW=null;}}
for(const nm_ of['gedText','icsText','exportCsv','exportView','renderAll','makeBook','bkHtml','makePoster','buildSvg']){const f=window[nm_];if(typeof f!=='function')continue;
window[nm_]=f.constructor.name==='AsyncFunction'?async function(){const on=privEnter();try{return await f.apply(this,arguments);}finally{if(on)privLeave();}}:function(){const on=privEnter();try{return f.apply(this,arguments);}finally{if(on)privLeave();}};}
{const bv=document.getElementById('bView');if(bv)bv.onclick=()=>window.exportView();window.__privEnter=privEnter;window.__privLeave=privLeave;}
{const _b=buildData;buildData=function(){if(PSW){const cur=people;people=PSW;try{return _b.apply(this,arguments);}finally{people=cur;}}return _b.apply(this,arguments);};}
const livingCount=()=>[...people.values()].filter(isLiving).length;
function updPriv(){const b=document.querySelector('#bPriv27 span:last-child');if(b)b.textContent='Скрывать живых при экспорте: '+(privOn()?'вкл':'выкл');}
after('bView',mkItem('bPriv27','◐︎','Скрывать живых при экспорте: выкл','Версия для чтения, GEDCOM, CSV, календарь, книга, печать, PDF и плакат покажут вместо живых «Живой родственник». Полная копия и запись в папку остаются полными.'),()=>{const on=!privOn();localStorage.setItem('privHide',on?'1':'0');updPriv();
toast(on?'Живые люди ('+livingCount()+') будут скрыты в версии для чтения, GEDCOM, CSV, календаре, книге, печати, PDF и плакате. Полная копия и запись в папку остаются полными. Живым считается тот, у кого нет даты смерти и кто родился не больше 110 лет назад или без даты; чтобы пометить умершего без даты, отметьте «смерть неизвестна».':'Скрытие живых выключено',on?12000:2500);});
updPriv();
/* ----- размер данных и сжатие фото ----- */
const b64bytes=s=>Math.round((s||'').length*0.75),fmtSz=b=>b>=1048576?(b/1048576).toFixed(1)+' МБ':Math.max(1,Math.round(b/1024))+' КБ';
function sizeStats(){let ph=0,nph=0,gi=0,ngi=0,gd=0,ngd=0;const rows=[];for(const p of people.values()){const a=b64bytes(p.photo);let b=0;if(p.photo)nph++;for(const it of p.gallery||[]){const s=b64bytes(it.data);b+=s;if((it.mime||'').startsWith('image/')){gi+=s;ngi++;}else{gd+=s;ngd++;}}ph+=a;rows.push({p,s:a+b});}
return{json:new Blob([JSON.stringify(buildData())]).size,ph,nph,gi,ngi,gd,ngd,top:rows.sort((x,y)=>y.s-x.s).slice(0,8)};}
async function recompressUrl(url,maxSide,q){const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});const k=Math.min(1,maxSide/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q);}
async function compressAll(preset,msg){const P=preset==='strong'?{main:480,gal:1000,q:.72}:{main:600,gal:1200,q:.8};pushUndo();let saved=0,changed=0,done=0;const all=[...people.values()];
for(const p of all){let ch=false;if(p.photo&&/^data:image\//.test(p.photo)&&p.photo.length>40000){try{const n=await recompressUrl(p.photo,P.main,P.q);if(n.length<p.photo.length*.85){saved+=b64bytes(p.photo)-b64bytes(n);p.photo=n;ch=true;}}catch(e){}}
if(p.gallery&&p.gallery.length){const g2=[];for(const it of p.gallery){if((it.mime||'').startsWith('image/')&&!/svg|gif/.test(it.mime)&&it.data.length>120000){try{const n=await recompressUrl(it.data,P.gal,P.q);if(n.length<it.data.length*.85){saved+=b64bytes(it.data)-b64bytes(n);g2.push({...it,data:n,mime:'image/jpeg',size:b64bytes(n)});ch=true;continue;}}catch(e){}}g2.push(it);}if(ch)p.gallery=g2;}
if(ch){await tx('persons','readwrite',s=>s.put(p));changed++;}if(++done%5===0)msg('Сжато: '+done+' из '+all.length+'…');}
if(changed){wrote();imgs.clear();draw();}return{saved,changed};}
function openSize(){const d=mkDlg('szdlg','Размер данных и копии',640),B=d.querySelector('.v27b');B.innerHTML='<p class="v27n">Считаю…</p>';
setTimeout(()=>{const s=sizeStats(),keep=localStorage.getItem('bkKeep')||'20';
B.innerHTML='<div id="szT"></div><h4 style="margin:12px 0 4px">Самые «тяжёлые» карточки</h4><div id="szTop"></div><h4 style="margin:12px 0 4px">Копии в папке</h4><div class="v27row"><label>Хранить датированных копий: <select id="szKeep" class="v27in"></select></label></div><p class="v27n">Автозапись обновляет только один основной файл; датированные копии создаются при ручном «Записать». Чем меньше копий, тем меньше места в облаке.</p><h4 style="margin:12px 0 4px">Сжатие фото</h4><p class="v27n">Уменьшает фото и картинки в карточках без заметной потери для просмотра. Перед сжатием можно отменить кнопкой ↶.</p><div class="v27row"><select id="szPre" class="v27in"><option value="mid">Умеренно: фото 600 px, картинки 1200 px, качество 80%</option><option value="strong">Сильнее: фото 480 px, картинки 1000 px, качество 72%</option></select><button type="button" id="szGo" class="v27btn">Сжать фото</button></div><div id="szMsg" class="v27n"></div>';
B.querySelector('#szT').innerHTML='<ul style="margin:4px 0 4px 18px"><li>Весь файл данных (JSON): <b>'+fmtSz(s.json)+'</b></li><li>Главные фото: '+s.nph+' шт., '+fmtSz(s.ph)+'</li><li>Картинки в карточках: '+s.ngi+' шт., '+fmtSz(s.gi)+'</li><li>Документы и записи: '+s.ngd+' шт., '+fmtSz(s.gd)+'</li></ul>';
B.querySelector('#szTop').innerHTML='<ol style="margin:4px 0 4px 18px">'+s.top.map(x=>'<li>'+esc(fullName(x.p))+' — '+fmtSz(x.s)+'</li>').join('')+'</ol>';
const k=B.querySelector('#szKeep');for(const v of['3','5','10','20','50']){const o=document.createElement('option');o.value=v;o.textContent=v;if(v===keep)o.selected=true;k.appendChild(o);}k.onchange=()=>localStorage.setItem('bkKeep',k.value);
B.querySelector('#szGo').onclick=async e=>{if(RO){toast('Режим просмотра: изменения отключены',3000);return;}e.target.disabled=true;const m=B.querySelector('#szMsg');try{const r=await compressAll(B.querySelector('#szPre').value,t=>m.textContent=t);m.textContent=r.changed?'Готово: изменено карточек '+r.changed+', освобождено примерно '+fmtSz(r.saved)+'. Нажмите «Записать», чтобы обновить копию.':'Сжимать нечего: все фото уже небольшие.';}catch(err){m.textContent='Не удалось: '+err.message;}e.target.disabled=false;};},30);}
after('bStats',mkItem('bSize27','⛁︎','Размер данных и копии…','Сколько места занимают фото и копии; сжатие фото'),openSize);
{const _pr=pruneBackups;pruneBackups=function(dir,keep){return _pr(dir,+localStorage.getItem('bkKeep')||keep);};}

for(const n of['renderAll','makePoster']){const f=window[n];if(typeof f!=='function')continue;window[n]=async function(){window.__fullImg=(window.__fullImg||0)+1;try{return await f.apply(this,arguments);}finally{if(--window.__fullImg===0)imgs.clear();}};}

/* ----- свернуть ветку и фокус ----- */
const COLK=()=>'coll_'+curDb();let COL=new Set(),FOC=null,_hk='',_hs=new Set(),_cnt=new Map();
try{COL=new Set(JSON.parse(localStorage.getItem(COLK())||'[]'));}catch(e){}
const saveCol=()=>{try{localStorage.setItem(COLK(),JSON.stringify([...COL]));}catch(e){}};
const kidsOf=id=>rels.filter(r=>r.kind==='parent'&&r.a===id).map(r=>r.b);
function descSet(c){const s=new Set(),q=[c];while(q.length){const x=q.shift();for(const k of kidsOf(x))if(!s.has(k)&&k!==c){s.add(k);q.push(k);}}for(const d of[...s])for(const sp of spousesOf(d))if(sp!==c&&!s.has(sp))s.add(sp);return s;}
window.__hidden=function(){const key=rev+'|'+[...COL].join(',')+'|'+(FOC?FOC.key:'')+'|'+people.size;if(key===_hk)return _hs;_hk=key;const hs=new Set();_cnt=new Map();
for(const c of COL){if(!people.has(c))continue;const s=descSet(c);_cnt.set(c,s.size);s.forEach(i=>hs.add(i));}
if(FOC)for(const id of people.keys())if(!FOC.set.has(id))hs.add(id);_hs=hs;return hs;};
window.__collKey=id=>COL.has(id)?'c':'';
window.collBadge=function(p){if(!COL.has(p.id))return;const t='+'+(_cnt.get(p.id)||0);ctx.save();ctx.font='bold 11px Segoe UI,Arial';const w=ctx.measureText(t).width+16;ctx.fillStyle='#b4690e';ctx.beginPath();ctx.roundRect(p.x+CW-w-6,p.y+CH-9,w,18,9);ctx.fill();ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.fillText(t,p.x+CW-w+2,p.y+CH);ctx.restore();};
function updCollBar(){let b=document.getElementById('collbar');if(!COL.size&&!FOC){if(b)b.style.display='none';return;}
if(!b){b=document.createElement('div');b.id='collbar';b.innerHTML='<span id="collTxt"></span><button type="button" id="collAll">Показать всё</button>';document.body.appendChild(b);b.querySelector('#collAll').onclick=()=>{COL.clear();FOC=null;saveCol();updCollBar();const a=document.getElementById('act');if(a)a.dataset.sel='';draw();};}
b.style.display='flex';b.querySelector('#collTxt').textContent=[COL.size?'Свёрнуто веток: '+COL.size:'',FOC?'Фокус: '+fullName(people.get(FOC.root)||{})+' (±'+FOC.n+')':''].filter(Boolean).join(' · ');}
function toggleCol(id){if(COL.has(id))COL.delete(id);else COL.add(id);saveCol();updCollBar();const a=document.getElementById('act');if(a)a.dataset.sel='';draw();}
async function startFocus(id){const v=await askInput('Сколько поколений вверх и вниз показать вокруг выбранного?','2',{inputmode:'numeric',ok:'Показать'});if(v===null)return;const n=Math.max(1,Math.min(10,parseInt(v)||2)),set=new Set([id]);
let fr=[id];for(let i=0;i<n;i++){const nx=[];for(const x of fr)for(const p of parentsOf(x))if(!set.has(p)){set.add(p);nx.push(p);}fr=nx;}
fr=[id];for(let i=0;i<n;i++){const nx=[];for(const x of fr)for(const k of kidsOf(x))if(!set.has(k)){set.add(k);nx.push(k);}fr=nx;}
for(const x of[...set])for(const sp of spousesOf(x))set.add(sp);
FOC={root:id,n,set,key:id+':'+n+':'+Date.now()};updCollBar();const a=document.getElementById('act');if(a)a.dataset.sel='';centerOn(id);draw();}
window.collBtns=(mk,id)=>{if(kidsOf(id).length||COL.has(id))mk(COL.has(id)?'Развернуть ветку':'Свернуть ветку',()=>toggleCol(id));mk('Фокус…',()=>startFocus(id));};
function reveal(id){if(!window.__hidden().has(id))return;if(FOC&&!FOC.set.has(id))FOC=null;for(const c of[...COL])if(descSet(c).has(id))COL.delete(c);saveCol();updCollBar();draw();}
{const _co=centerOn;centerOn=function(id){reveal(id);return _co.apply(this,arguments);};const _se=search;search=function(){const r=_se.apply(this,arguments);if(sel)reveal(sel);return r;};}
cv.addEventListener('click',e=>{if(!COL.size)return;const w=toWorld(e.offsetX,e.offsetY);for(const id of COL){const p=people.get(id);if(p&&w[0]>=p.x+CW-64&&w[0]<=p.x+CW+4&&w[1]>=p.y+CH-12&&w[1]<=p.y+CH+12){toggleCol(id);e.stopImmediatePropagation();return;}}},true);
updCollBar();

window.toggleCol=toggleCol;window.startFocus=startFocus;
/* ----- автозаполнение ----- */
const dlE=id=>{let d=document.getElementById(id);if(!d){d=document.createElement('datalist');d.id=id;document.body.appendChild(d);}return d;};
function refreshLists(){const add=(m,v)=>{v=(v||'').trim();if(v)m.set(v,(m.get(v)||0)+1);};const pl=new Map(),ln=new Map(),fn=new Map(),mn=new Map();
for(const p of people.values()){add(pl,p.place);add(pl,p.deathPlace);add(pl,p.burial);for(const e of p.events||[])add(pl,e.place);add(ln,p.last);add(ln,p.maiden);add(fn,p.first);add(mn,p.middle);}
const fill=(id,m)=>dlE(id).replaceChildren(...[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ru')).slice(0,500).map(x=>{const o=document.createElement('option');o.value=x[0];return o;}));
fill('dlPlaces27',pl);fill('dlLast27',ln);fill('dlFirst27',fn);fill('dlMid27',mn);}
{const f=$('#f');for(const[n,l]of[['place','dlPlaces27'],['deathPlace','dlPlaces27'],['burial','dlPlaces27'],['last','dlLast27'],['maiden','dlLast27'],['first','dlFirst27'],['middle','dlMid27']]){const e=f.elements[n];if(e)e.setAttribute('list',l);}
new MutationObserver(()=>{$('#xEvList').querySelectorAll('input[placeholder="место"]').forEach(i=>i.setAttribute('list','dlPlaces27'));}).observe($('#xEvList'),{childList:true});}
{const _o=openEditor;openEditor=function(){refreshLists();return _o.apply(this,arguments);};}
const PATR_EX={'Павел':'Павлович','Пётр':'Петрович','Михаил':'Михайлович','Лев':'Львович','Яков':'Яковлевич','Даниил':'Данилович','Гавриил':'Гаврилович','Исаак':'Исаакович','Фёдор':'Фёдорович','Фома':'Фомич','Лука':'Лукич','Илья':'Ильич','Кузьма':'Кузьмич','Никита':'Никитич','Савва':'Саввич','Ефим':'Ефимович','Матвей':'Матвеевич','Семён':'Семёнович','Прохор':'Прохорович','Тимофей':'Тимофеевич','Макар':'Макарович'};
const SOFT=['Василий','Анатолий','Юрий','Геннадий','Евгений','Аркадий','Григорий','Валерий','Виталий','Арсений','Леонтий','Дорофей'];
function patr(first,female){first=(first||'').trim().split(/\s+/)[0];if(!first)return'';const cap=first[0].toUpperCase()+first.slice(1);let m=PATR_EX[cap];
if(!m){if(/(ай|ей)$/.test(cap))m=cap.slice(0,-1)+'евич';else if(SOFT.includes(cap))m=cap.slice(0,-2)+'ьевич';else if(/ий$/.test(cap))m=cap.slice(0,-2)+'иевич';else if(/ь$/.test(cap))m=cap.slice(0,-1)+'евич';else if(/[ая]$/.test(cap))m=cap.slice(0,-1)+'ич';else if(/[аеёиоуыэюя]$/.test(cap))m='';else m=cap+'ович';}
if(!m)return'';if(!female)return m;const FEM={'Ильич':'Ильинична','Лукич':'Лукинична','Кузьмич':'Кузьминична','Фомич':'Фоминична','Никитич':'Никитична','Саввич':'Саввична'};if(FEM[m])return FEM[m];
return m.replace(/ович$/,'овна').replace(/евич$/,'евна').replace(/ьевич$/,'ьевна').replace(/ич$/,'ична');}
const femLast=s=>{s=(s||'').trim();if(/(ов|ев|ёв|ин|ын)$/i.test(s))return s+'а';if(/ский$/i.test(s))return s.slice(0,-2)+'ая';if(/цкий$/i.test(s))return s.slice(0,-2)+'ая';if(/(ной|вой)$/i.test(s))return s.slice(0,-2)+'ая';return s;};
const maleLast=s=>{s=(s||'').trim();if(/(ов|ев|ёв|ин|ын)а$/i.test(s))return s.slice(0,-1);if(/ская$/i.test(s)||/цкая$/i.test(s))return s.slice(0,-2)+'ий';if(/(на|ва)я$/i.test(s))return s.slice(0,-2)+'ой';return s;};
$('#f').elements.gender.addEventListener('change',()=>{const f=$('#f'),g=f.elements.gender.value;if(!g)return;const d=window.__edData||{};let ff=d._ff,fl=d._fl;
if(!ff&&window.__edPid){const par=parentsOf(window.__edPid).map(i=>people.get(i)).find(q=>q&&q.gender==='М');if(par){ff=par.first;fl=par.last;}}
if(ff){const cm=f.elements.middle.value.trim();if(!cm||cm===patr(ff,true)||cm===patr(ff,false)){const v=patr(ff,g==='Ж');if(v)f.elements.middle.value=v;}}
if(fl){const cur=f.elements.last.value.trim();if(!cur||cur===fl||cur===femLast(fl)||cur===maleLast(fl))f.elements.last.value=g==='Ж'?femLast(fl):fl;}});
{const _s=savePerson;savePerson=async function(p){if(p&&(p._ff!==undefined||p._fl!==undefined)){delete p._ff;delete p._fl;}return _s.call(this,p);};}
/* ----- панель «чего не хватает» ----- */
function openGaps(){if(!people.size){toast('Древо пока пустое',2500);return;}const d=mkDlg('gpdlg','Чего не хватает',760),B=d.querySelector('.v27b'),yr=new Date().getFullYear(),ps=[...people.values()],hasSrc=p=>!!(p.birthSrc||p.deathSrc||p.sources);
const CATS=[['Нет даты рождения',p=>!p.birth&&!p.birthUnk],['Нет места рождения',p=>!p.place],['Нет фото',p=>!p.photo],['Нет источников сведений',p=>!hasSrc(p)],['Не указаны родители',p=>!parentsOf(p.id).length],['Не указан пол',p=>!p.gender],
['Родились больше 100 лет назад, а даты смерти нет (возможно, умерли)',p=>{const by=+((p.birth||'').slice(0,4));return by&&yr-by>100&&!isDead(p);}],['Умершие без места смерти и захоронения',p=>p.death&&!p.deathPlace&&!p.burial]];
const score=p=>{const it=[!!(p.birth||p.birthUnk),!!p.place,!!p.photo,hasSrc(p)];if(isDead(p)){it.push(!!(p.death||p.deathUnk));if(p.death)it.push(!!(p.deathPlace||p.burial));}return[it.filter(Boolean).length,it.length];};
let got=0,tot=0;for(const p of ps){const[a,b]=score(p);got+=a;tot+=b;}const pct=tot?Math.round(got/tot*100):0;
B.innerHTML='<div style="margin:2px 0 10px"><b>Полнота данных: '+pct+'%</b><div style="height:12px;background:#8883;border-radius:6px;overflow:hidden;margin-top:4px"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#d9822b,#52a05a)"></div></div><div class="v27n">Учитываются: дата и место рождения, фото, источники, для умерших ещё дата и место смерти или захоронения. Отметка «неизвестна» считается заполнением.</div></div><h4 style="margin:10px 0 4px">Чего не хватает</h4><div id="gpC"></div><h4 style="margin:14px 0 4px">По веткам (по фамилиям)</h4><div id="gpB"></div>';
const goto=id=>{d.close();centerOn(id);sel=id;draw();};
const addTasks=async(list,txt)=>{if(RO){toast('Режим просмотра: изменения отключены',3000);return;}if(!list.length||!await askBox('Добавить задачу «'+txt+'» '+list.length+' чел.?',{ok:'Добавить'}))return;pushUndo();for(const p of list){const q=people.get(p.id);q.tasks=[...(q.tasks||[]),{id:Date.now()+Math.random(),text:txt,done:false,due:'',created:Date.now()}];await savePerson(q);}toast('Задачи добавлены: '+list.length,3000);};
const C=B.querySelector('#gpC');for(const[t,fn]of CATS){const list=ps.filter(fn);const box=document.createElement('div');box.className='dup';const head=document.createElement('div');head.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap';const b=document.createElement('b');b.textContent=t+': '+list.length;head.appendChild(b);
if(list.length){const sp=document.createElement('span');sp.style.cssText='margin-left:auto;display:flex;gap:6px';const mk=(x,f)=>{const bt=document.createElement('button');bt.type='button';bt.className='v27btn v27sec';bt.textContent=x;bt.onclick=f;sp.appendChild(bt);};
const ul=document.createElement('div');ul.style.cssText='display:none;margin-top:6px;font-size:13px;max-height:180px;overflow:auto';list.slice(0,300).forEach(p=>{const a=document.createElement('div');a.textContent=fullName(p)+(p.birth?' ('+p.birth.slice(0,4)+')':'');a.style.cssText='cursor:pointer;padding:2px 0';a.onclick=()=>goto(p.id);ul.appendChild(a);});if(list.length>300){const m=document.createElement('div');m.textContent='… и ещё '+(list.length-300);ul.appendChild(m);}
mk('Показать',()=>{ul.style.display=ul.style.display==='none'?'block':'none';});mk('Подсветить',()=>{hl={mode:'gap',root:list[0].id,set:new Set(list.map(p=>p.id))};$('#hlTxt').textContent=t+' ('+list.length+' чел.)';$('#hlbar').style.display='block';d.close();draw();});mk('Задача всем',()=>addTasks(list,t.replace(/^Нет /,'Найти ').replace(/^Не указан[ыо]? /,'Выяснить ')));head.appendChild(sp);box.append(head,ul);}else box.appendChild(head);C.appendChild(box);}
const sp0=rels.filter(r=>r.kind==='spouse'&&!r.start&&people.get(r.a)&&people.get(r.b));if(sp0.length){const box=document.createElement('div');box.className='dup';const b=document.createElement('b');b.textContent='Союзы без даты начала: '+sp0.length;box.appendChild(b);const ul=document.createElement('div');ul.style.cssText='margin-top:6px;font-size:13px;max-height:160px;overflow:auto';sp0.slice(0,200).forEach(r=>{const a=document.createElement('div');a.textContent=fullName(people.get(r.a))+' и '+fullName(people.get(r.b));a.style.cssText='cursor:pointer;padding:2px 0';a.onclick=()=>goto(r.a);ul.appendChild(a);});box.appendChild(ul);C.appendChild(box);}
const groups=new Map();for(const p of ps){const k=maleLast(((p.last||p.maiden||'').trim()||'без фамилии')).toLowerCase(),g=groups.get(k)||{k:(p.last||p.maiden||'Без фамилии'),ids:[],a:0,b:0};const[a,b]=score(p);g.ids.push(p.id);g.a+=a;g.b+=b;groups.set(k,g);}
const rows=[...groups.values()].filter(g=>g.ids.length>0).map(g=>({...g,pct:g.b?Math.round(g.a/g.b*100):0})).sort((x,y)=>x.pct-y.pct||y.ids.length-x.ids.length);
const BR=B.querySelector('#gpB');const tb=document.createElement('table');tb.style.cssText='width:100%;border-collapse:collapse;font-size:14px';tb.innerHTML='<tr style="text-align:left;opacity:.7"><th>Фамилия</th><th>Людей</th><th>Полнота</th><th></th></tr>';
rows.slice(0,60).forEach(g=>{const tr=document.createElement('tr');tr.style.borderTop='1px solid #8883';const td=t=>{const c=document.createElement('td');c.style.padding='5px 6px';c.textContent=t;tr.appendChild(c);return c;};td(maleLast(g.k));td(String(g.ids.length));const c=td('');c.innerHTML='<div style="display:flex;align-items:center;gap:6px"><div style="width:90px;height:8px;background:#8883;border-radius:4px;overflow:hidden"><div style="height:100%;width:'+g.pct+'%;background:'+(g.pct<40?'#d9822b':g.pct<70?'#d9b52b':'#52a05a')+'"></div></div>'+g.pct+'%</div>';
const e=td('');const bt=document.createElement('button');bt.type='button';bt.className='v27btn v27sec';bt.textContent='Подсветить';bt.onclick=()=>{hl={mode:'grp',root:g.ids[0],set:new Set(g.ids)};$('#hlTxt').textContent='Ветка «'+maleLast(g.k)+'»: '+g.ids.length+' чел., полнота '+g.pct+'%';$('#hlbar').style.display='block';d.close();draw();};e.appendChild(bt);tb.appendChild(tr);});BR.appendChild(tb);}
window.__v4={patr,femLast,maleLast};
after('bStats',mkItem('bGaps27','◔︎','Чего не хватает…','Полнота данных, список пробелов по категориям и ветвям'),openGaps);

/* ===== v4.0.1: проверка связей ===== */
const brokenRels=()=>rels.filter(r=>!people.has(r.a)||!people.has(r.b));
const lonelyPeople=()=>[...people.values()].filter(p=>!rels.some(r=>(r.a===p.id&&people.has(r.b))||(r.b===p.id&&people.has(r.a))));
async function dropRel(r){undoBurst();wrote();await tx('rels','readwrite',s=>s.delete(r.id));rels=rels.filter(x=>x!==r);}
function goPerson(p){sel=p.id;view.s=1;view.x=cv.clientWidth/2-(p.x+CW/2);view.y=cv.clientHeight/2-(p.y+CH/2);draw();}
function openLinks(){const br=brokenRels(),lone=lonelyPeople(),isSp=(a,b)=>rels.some(r=>r.kind==='spouse'&&((r.a===a&&r.b===b)||(r.a===b&&r.b===a)));
const bs=br.filter(r=>r.kind==='parent'&&people.has(r.a)&&!people.has(r.b)).sort((x,y)=>x.id-y.id),gr=[];
for(const r of bs){const g=gr[gr.length-1];if(g&&r.id-g.last.id===1&&!g.pars.includes(r.a)&&isSp(g.pars[0],r.a)){g.pars.push(r.a);g.rels.push(r);g.last=r;}else gr.push({pars:[r.a],rels:[r],last:r});}
const taken=new Set();for(const g of gr){const ref=people.get(g.pars[0]);let best=null,bd=1e9;for(const c of lone){if(taken.has(c.id)||c.y<ref.y+CH/2)continue;const dd=Math.hypot((c.x||0)-ref.x,(c.y||0)-(ref.y+CH+GY));if(dd<bd){bd=dd;best=c;}}if(best){g.guess=best.id;taken.add(best.id);}}
const d=mkDlg('lkdlg','Проверка связей',680),B=d.querySelector('.v27b');
const nm=p=>fullName(p)+(p.birth?' ('+String(p.birth).slice(0,4)+')':'')+' №'+p.id;
let h='';if(!br.length)h+='<p>Пустых и повреждённых связей нет.</p>';else h+='<p>Найдено пустых связей: <b>'+br.length+'</b>. Они появились из-за ошибки версии 4.0.0: ребёнок создавался, но не привязывался к родителям. Для каждого случая ниже выберите ребёнка (программа подобрала наиболее вероятного по положению на схеме) и нажмите «Исправить». Оставшиеся пустые связи будут удалены.</p>';
if(gr.length){h+='<div class="lkrows">';gr.forEach((g,i)=>{h+='<div style="margin:8px 0;padding:8px;border:1px solid rgba(128,128,128,.35);border-radius:8px"><div style="margin-bottom:4px">Родители: <b>'+esc(g.pars.map(id=>fullName(people.get(id))).join(' и '))+'</b></div><select data-g="'+i+'" style="width:100%;padding:5px"><option value="">— не привязывать —</option>'+lone.map(c=>'<option value="'+c.id+'"'+(c.id===g.guess?' selected':'')+'>'+esc(nm(c))+'</option>').join('')+'</select></div>';});h+='</div>';}
if(lone.length){h+='<p style="margin-top:12px"><b>Люди без единой связи ('+lone.length+'):</b></p><div class="lklone" style="max-height:20vh;overflow:auto">'+lone.slice(0,40).map(p=>'<div><a href="#" data-p="'+p.id+'">'+esc(nm(p))+'</a></div>').join('')+(lone.length>40?'<div>… и ещё '+(lone.length-40)+'</div>':'')+'</div><p style="opacity:.7;font-size:12.5px">Это нормально для только что добавленных людей; остальных привяжите через «Связать с существующим».</p>';}
B.innerHTML=h;B.querySelectorAll('a[data-p]').forEach(a=>a.onclick=e=>{e.preventDefault();d.close();goPerson(people.get(+a.dataset.p));});
if(br.length){const bt=document.createElement('button');bt.type='button';bt.textContent='Исправить';bt.className='primary';bt.style.marginTop='10px';bt.onclick=async()=>{if(typeof RO!=='undefined'&&RO){toast('Режим просмотра: изменения отключены',3000);return;}
let n=0;for(const s of B.querySelectorAll('select[data-g]')){const g=gr[+s.dataset.g],cid=+s.value;if(!cid||!people.has(cid))continue;for(const pid of g.pars){await addRel(pid,cid,'parent');}n++;}
for(const r of brokenRels())await dropRel(r);draw();d.close();toast('Привязано детей: '+n+'. Пустые связи удалены.',5000);};B.appendChild(bt);}}
window.__brokenRels=brokenRels;window.__openLinks=openLinks;
after('bGaps27',mkItem('bLinks401','⛓︎','Проверка связей…','Пустые связи и люди без родственников; исправление детей, потерявших родителей'),openLinks);

/* ===== v4.1: полезные сайты ===== */
const SITES0=[
['Война и награды','Память народа','https://pamyat-naroda.ru/','Участники войны, документы частей, боевые операции. Поиск по фамилии, имени, отчеству и году рождения.'],
['Война и награды','ОБД «Мемориал»','https://obd-memorial.ru/','Банк данных о погибших, умерших и пропавших без вести: донесения о потерях, списки захоронений, картотеки, военнопленные.'],
['Война и награды','Подвиг народа','https://podvignaroda.ru/','Наградные документы 1941–1945 годов: указы, приказы, наградные листы.'],
['Репрессии','Жертвы политического террора в СССР','https://lists.memo.ru/','Списки по алфавиту (версия 2016 года).'],
['Репрессии','База данных «Мемориала»','https://base.memo.ru/','Дополненная версия списков жертв политических репрессий.'],
['Репрессии','Открытый список','https://openlist.wiki/','Проект-партнёр «Мемориала»: открытая база имён репрессированных.'],
['Метрики и общие базы','FamilySearch','https://www.familysearch.org/','Бесплатные архивы, микрофильмы и общее дерево со всего мира.'],
['Метрики и общие базы','ВГД: Всероссийское генеалогическое древо','https://vgd.ru/','Форум и база для поиска предков в России, помощь специалистов.'],
['Метрики и общие базы','Geni','https://www.geni.com/','Мировое общее дерево, совместная работа над профилями.']];
function sitesCfg(){try{const c=JSON.parse(localStorage.getItem('sitesCfg')||'{}');return{custom:Array.isArray(c.custom)?c.custom:[],hidden:Array.isArray(c.hidden)?c.hidden:[]};}catch(e){return{custom:[],hidden:[]};}}
const sitesSave=c=>{try{localStorage.setItem('sitesCfg',JSON.stringify(c));}catch(e){}};
function openSites(){const d=mkDlg('stdlg','Полезные сайты',740),B=d.querySelector('.v27b');let showHid=false;
const el=(t,txt,css)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(css)e.style.cssText=css;return e;};
const render=()=>{const c=sitesCfg();B.replaceChildren();
B.appendChild(el('p','Ссылки открываются в новой вкладке, программа ничего не отправляет на эти сайты. Искать удобнее так: сначала только фамилия, потом фамилия и имя, затем все данные; «е» и «ё» в поиске не различаются. Найденное записывайте в карточку (источники, задачи).','margin:0 0 8px;opacity:.75;font-size:13px'));
const all=[...SITES0.map(x=>({g:x[0],t:x[1],u:x[2],d:x[3],b:1})),...c.custom.map((x,i)=>({g:x.g||'Мои сайты',t:x.t,u:x.u,d:x.d||'',i}))];
const nh=all.filter(x=>x.b&&c.hidden.includes(x.u)).length;const groups=[...new Set(all.map(x=>x.g))];
for(const g of groups){const items=all.filter(x=>x.g===g&&(showHid||!(x.b&&c.hidden.includes(x.u))));if(!items.length)continue;
B.appendChild(el('h4',g,'margin:12px 0 4px'));
for(const x of items){const hid=x.b&&c.hidden.includes(x.u);const row=el('div',null,'display:flex;gap:8px;align-items:flex-start;padding:6px 8px;margin:3px 0;border:1px solid rgba(128,128,128,.35);border-radius:8px'+(hid?';opacity:.5':''));
const tx=el('div',null,'flex:1;min-width:0');const a=el('a',x.t,'font-weight:600');a.href=x.u;a.target='_blank';a.rel='noopener noreferrer';tx.appendChild(a);
if(x.d)tx.appendChild(el('div',x.d,'font-size:12.5px;opacity:.8'));tx.appendChild(el('div',x.u.replace(/^https?:\/\//,''),'font-size:11.5px;opacity:.55;word-break:break-all'));
const bt=el('button',x.b?(hid?'Вернуть':'Скрыть'):'✕');bt.type='button';bt.title=x.b?(hid?'Показывать этот сайт':'Скрыть из списка'):'Удалить свой сайт';
bt.onclick=()=>{const cc=sitesCfg();if(x.b){cc.hidden=hid?cc.hidden.filter(u=>u!==x.u):[...cc.hidden,x.u];}else cc.custom.splice(x.i,1);sitesSave(cc);render();};
row.append(tx,bt);B.appendChild(row);}}
if(nh){const sh=el('button',showHid?'Не показывать скрытые':'Показать скрытые ('+nh+')','margin-top:8px');sh.type='button';sh.onclick=()=>{showHid=!showHid;render();};B.appendChild(sh);}
B.appendChild(el('h4','Добавить свой сайт','margin:14px 0 4px'));
const f=el('div',null,'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px');
const mk=(ph,v)=>{const i=el('input');i.style.cssText='min-width:0;width:100%;box-sizing:border-box';i.placeholder=ph;if(v)i.value=v;return i;};
const iT=mk('Название'),iU=mk('Адрес, например https://archive.example.ru'),iD=mk('Что там искать (по желанию)'),iG=mk('Раздел','Мои сайты');
f.append(iT,iU,iD,iG);B.appendChild(f);
const ad=el('button','Добавить','margin-top:6px');ad.type='button';
ad.onclick=()=>{let u=iU.value.trim(),t=iT.value.trim();if(!u){toast('Укажите адрес сайта',2500);return;}if(!/^https?:\/\//i.test(u))u='https://'+u;
try{const o=new URL(u);if(!/^https?:$/.test(o.protocol)||!o.hostname.includes('.'))throw 0;u=o.href;}catch(e){toast('Адрес сайта указан неверно',3000);return;}
const cc=sitesCfg();cc.custom.push({t:t||u.replace(/^https?:\/\//,''),u,d:iD.value.trim(),g:iG.value.trim()||'Мои сайты'});sitesSave(cc);render();};
B.appendChild(ad);};
render();}
window.__openSites=openSites;
after('bLinks401',mkItem('bSites410','↗︎','Полезные сайты…','Архивы и базы для поиска предков: Память народа, ОБД «Мемориал», Подвиг народа и другие; можно добавить свои'),openSites);

/* ===== v3.4: перегруппировка меню «Файл» и «Инструменты» ===== */
(function regroupMenus(){const G=id=>document.getElementById(id),sep=()=>{const d=document.createElement('div');d.className='msep';return d;};
const head=t=>{const b=document.createElement('button');b.type='button';b.className='subhead';b.innerHTML='<span class="mi">▸</span><span></span>';b.lastChild.textContent=t;const sub=document.createElement('div');sub.className='sub';b.addEventListener('click',e=>{e.stopPropagation();b.classList.toggle('open');sub.classList.toggle('open');});return[b,sub];};
const fill=(sub,ids)=>{for(const i of ids){const e=G(i);if(e)sub.appendChild(e);}};
const rebuild=(menuId,list)=>{const m=G(menuId);if(!m)return;const placed=new Set();list.forEach(e=>{placed.add(e);e.querySelectorAll&&e.querySelectorAll('button').forEach(x=>placed.add(x));});
const left=[...m.querySelectorAll('button')].filter(b=>!b.classList.contains('subhead')&&!placed.has(b));m.replaceChildren(...list.filter(Boolean),...left);};
const fm=G('fileMenu'),tm=G('toolMenu');if(!fm||!tm)return;
const heads=[...fm.querySelectorAll('.subhead')],expH=heads[0],impH=heads[1];
if(expH&&impH){const expS=expH.nextElementSibling,impS=impH.nextElementSibling;impH.lastChild.textContent='Импорт и копии';
fill(expS,['bExp','bEnc','bGedExp','bCsvExp27','bIcs','bView','bPriv27']);fill(impS,['bImp','bGedImp','bCsvImp27','bMerge46','bCmp27']);
rebuild('fileMenu',[G('bPrint'),G('bPdf'),G('bPoster27'),sep(),expH,expS,impH,impS,G('bRestore'),sep(),G('bBook')]);}
const PINK='toolPins',readPins=()=>{try{const a=JSON.parse(localStorage.getItem(PINK)||'[]');return Array.isArray(a)?a:[];}catch(e){return[];}};
const TG=[['Проверка и анализ',['bCheck','bDup','bStats','bGaps27','bLinks401','bSize27','bFilt27','bTags']],['Родство',['bRel','bFan','bSosa27','bChrono27']],['Даты и места',['bBday','bCal27','bPlaces','bMap27']],['Родственники',['bQa27','bQi27','bTasks27']],['Поиск предков',['bSites410']]];
const groups=TG.map(([t,ids])=>{const[b,s]=head(t);return{b,s,ids};}),allIds=TG.flatMap(g=>g[1]);
const PIN='<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M15 3l6 6-1.6.9-3.2 3.2.4 4.5-1.6 1.6-3.7-3.7-5.4 5.4-1.2-1.2 5.4-5.4L6.4 10.6 8 9l4.5.4 3.2-3.2L15 3z"/></svg>';
const toggle=id=>{const pins=readPins(),k=pins.indexOf(id);if(k>=0)pins.splice(k,1);else pins.push(id);try{localStorage.setItem(PINK,JSON.stringify(pins));}catch(e){}renderTools();};
for(const id of allIds){const e=G(id);if(!e||e.querySelector('.pin'))continue;const p=document.createElement('span');p.className='pin';p.setAttribute('role','button');p.innerHTML=PIN;p.addEventListener('click',ev=>{ev.stopPropagation();ev.preventDefault();toggle(id);});e.insertBefore(p,e.firstChild);}
function renderTools(){const pins=readPins().filter((i,k,a)=>allIds.includes(i)&&G(i)&&a.indexOf(i)===k);
for(const id of allIds){const e=G(id);if(!e)continue;const p=e.querySelector('.pin'),on=pins.includes(id);if(p){p.classList.toggle('on',on);p.title=on?'Открепить':'Закрепить вверху меню';}}
const list=[G('bLay'),sep(),...pins.map(G)];if(pins.length)list.push(sep());
for(const g of groups){const rest=g.ids.filter(i=>!pins.includes(i));g.s.replaceChildren(...rest.map(G).filter(Boolean));if(rest.length)list.push(g.b,g.s);}
rebuild('toolMenu',list);}
renderTools();window.__renderTools=renderTools;
})();

/* ===== v4.0.1: журнал ошибок ===== */
(function(){const L=window.__errLog,fmt=t=>new Date(t).toLocaleString('ru-RU');
const seen=()=>{try{return +localStorage.getItem('errSeen')||0;}catch(e){return 0;}};
const it=mkItem('bErrLog','⚠︎','Журнал ошибок','Технические ошибки программы и отчёт для разработчика');after('bHelp',it,openErrLog);
function updLbl(){const n=L.filter(e=>e.t>seen()).length;it.lastChild.textContent='Журнал ошибок'+(n?' ('+n+')':'');}
let lastToast=0;window.addEventListener('errlog',()=>{updLbl();if(Date.now()-lastToast>60000){lastToast=Date.now();toast('Произошла ошибка. Подробности: Настройки → О программе → Журнал ошибок',5000);}});updLbl();
function report(){const nb=__brokenRels().length;let s='Генеалогическое древо '+APP_VERSION+' ('+APP_DATE+')\nБраузер: '+navigator.userAgent+'\nЛюдей: '+people.size+', связей: '+rels.length+', пустых связей: '+nb+'\nЗаписей в журнале: '+L.length+'\n\n';
L.slice().reverse().forEach((e,i)=>{s+=(i+1)+'. '+fmt(e.t)+(e.n>1?' (×'+e.n+')':'')+' ['+e.k+'] '+e.m+'\n   '+(e.s||'')+'\n   '+(e.st||'')+'\n   Перед этим нажимали: '+(e.bc||'—')+'\n';});if(!L.length)s+='Ошибок не зафиксировано.\n';return s;}
function openErrLog(){try{localStorage.setItem('errSeen',String(Date.now()));}catch(e){}updLbl();
const d=mkDlg('eldlg','Журнал ошибок',720),B=d.querySelector('.v27b');
B.innerHTML='<p style="margin:0 0 8px;opacity:.75;font-size:13px">Здесь копятся технические сбои программы (только в этом браузере). В отчёт попадают версия, браузер, число людей и связей и тексты ошибок; имён и данных людей в нём нет. Если что-то сломалось, нажмите «Скопировать отчёт» и пришлите его.</p><div class="elb" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"></div><div class="elist" style="max-height:46vh;overflow:auto;font-size:12.5px"></div>';
const bar=B.querySelector('.elb'),ls=B.querySelector('.elist');
const mk=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;bar.appendChild(b);return b;};
mk('Скопировать отчёт',async()=>{const t=report();try{await navigator.clipboard.writeText(t);toast('Отчёт скопирован',3000);}catch(e){download('family_tree_error_report.txt',new Blob([t],{type:'text/plain;charset=utf-8'}));toast('Отчёт сохранён файлом',3000);}});
mk('Скачать .txt',()=>download('family_tree_error_report.txt',new Blob([report()],{type:'text/plain;charset=utf-8'})));
mk('Проверка связей…',()=>{d.close();__openLinks();});
mk('Очистить',()=>{L.length=0;try{localStorage.setItem('errLog','[]');}catch(e){}updLbl();ls.innerHTML='<p>Журнал пуст.</p>';});
ls.innerHTML=L.length?L.slice().reverse().map(e=>'<div style="margin:6px 0;padding:6px 8px;border:1px solid rgba(128,128,128,.35);border-radius:6px"><div><b>'+esc(e.m)+'</b>'+(e.n>1?' <span style="opacity:.7">×'+e.n+'</span>':'')+'</div><div style="opacity:.7">'+esc(fmt(e.t))+' · '+esc(e.k)+(e.s?' · '+esc(e.s):'')+'</div>'+(e.bc?'<div style="opacity:.7">Перед этим: '+esc(e.bc)+'</div>':'')+'</div>').join(''):'<p>Ошибок не зафиксировано.</p>';}
window.__errReport=report;})();

/* ===== v4.1: другие имена в карточке и в поиске дублей ===== */
{const _oe=openEditor;openEditor=function(data,pid){const work=((data&&data.alt)||[]).map(a=>({t:a.t,n:a.n}));const pr=_oe.apply(this,arguments);
const box=document.getElementById('altBox');if(box){const draw=()=>{box.replaceChildren();work.forEach((a,i)=>{const r=document.createElement('div');r.style.cssText='display:flex;gap:4px';
const s=document.createElement('select');s.style.cssText='flex:0 0 42%;max-width:210px;min-width:0';ALTT.forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;if(a.t===v)o.selected=true;s.appendChild(o);});s.onchange=()=>{a.t=s.value;};
const t=document.createElement('input');t.value=a.n||'';t.placeholder='Имя целиком, как писали';t.style.cssText='flex:1;min-width:0;width:auto';t.oninput=()=>{a.n=t.value;};
const x=document.createElement('button');x.type='button';x.textContent='✕';x.title='Убрать';x.onclick=()=>{work.splice(i,1);draw();};r.append(s,t,x);box.appendChild(r);});
const add=document.createElement('button');add.type='button';add.textContent='+ Добавить вариант имени';add.onclick=()=>{work.push({t:'spell',n:''});draw();};box.appendChild(add);};draw();}
return pr.then(o=>{if(o){const a=work.map(x=>({t:x.t||'spell',n:(x.n||'').trim()})).filter(x=>x.n);if(a.length)o.alt=a;else delete o.alt;}return o;});};}
{const _fd=findDups;findDups=function(){const out=_fd.apply(this,arguments);try{const ig=dupIgnore(),arr=[...people.values()],have=new Set(out.map(x=>x.a.id+'-'+x.b.id));
const toks=s=>norm(s).split(/\s+/).filter(Boolean),rel=(a,b)=>rels.some(r=>(r.a===a.id&&r.b===b.id)||(r.a===b.id&&r.b===a.id));
for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++){const a=arr[i],b=arr[j],key=a.id+'-'+b.id;if(have.has(key)||ig.has(key)||rel(a,b))continue;
const hit=(x,y)=>{const f=norm(y.first),l=norm(y.last);if(!f||!l)return false;return(x.alt||[]).some(al=>{const T=toks(al.n);return T.includes(f)&&T.includes(l);});};
if(!(hit(a,b)||hit(b,a)))continue;const ya=+(a.birth||'').slice(0,4)||0,yb=+(b.birth||'').slice(0,4)||0;if(ya&&yb&&Math.abs(ya-yb)>1)continue;
out.push({a,b,score:3,why:['имя совпадает с вариантом написания']});have.add(key);}}catch(e){}return out.sort((x,y)=>y.score-x.score).slice(0,60);};}

setTimeout(()=>{try{if(!(typeof RO!=='undefined'&&RO)&&people.size&&__brokenRels().length)toast('Найдены пустые связи: возможно, у детей потерялись родители. Откройте «Инструменты → Проверка связей»',10000);}catch(e){}},4500);
window.__v4={esc,ov,closeOv,mkDlg,fmtDT,metaGet,metaSet,getDirL,trkStr,relKey,lockOn,devName,devId:()=>devId,setSync:v=>{SYNC=v;},get SYNC(){return SYNC;},get RO(){return RO;},get ovOpen(){return ovOpen;},get mine(){return mine;}};
})();
