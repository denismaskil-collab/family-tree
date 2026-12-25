

/* ===== v2.2: события, метки, свои поля ===== */
const EV_TYPES=['Учёба','Служба','Работа','Переезд','Награда','Крещение','Болезнь / ранение','Другое'];
const cfList=()=>{try{return JSON.parse(localStorage.getItem('customFields')||'[]');}catch(e){return[];}};
const dparts=s=>{const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(s||'');return m?[+m[1],m[2]?+m[2]:0,m[3]?+m[3]:0]:null;};
function cmpDate(a,b){const x=dparts(a),y=dparts(b);if(!x||!y)return 0;for(let i=0;i<3;i++){if(!x[i]||!y[i])return 0;if(x[i]!==y[i])return x[i]<y[i]?-1:1;}return 0;}
let _ev=[];
function renderEv(){const list=$('#xEvList');list.innerHTML='';_ev.forEach((e,i)=>{const row=document.createElement('div');row.className='xev';
const sel_=document.createElement('select');for(const t of EV_TYPES){const o=document.createElement('option');o.textContent=t;sel_.appendChild(o);}sel_.value=EV_TYPES.includes(e.type)?e.type:'Другое';e.type=sel_.value;sel_.onchange=()=>e.type=sel_.value;
const mk=(ph,key,fmt)=>{const inp=document.createElement('input');inp.placeholder=ph;if(fmt)inp.title='Можно точную дату (12.05.1942), год, месяц (май 1942), «около 1942», «до 1942», «после 1942», период (1941–1945 или «с 1941 по 1945»), время года (осень 1941, зима 1941/42), десятилетие (1940-е, конец 1940-х)';inp.value=fmt?dateInput(e,'date'):(e[key]||'');inp.oninput=()=>{if(fmt){const v=inp.value.trim();for(const f of['Q','2','J','2J','T'])delete e['date'+f];if(!v){e.date='';inp.style.borderColor='';return;}if(parseDateX(v)===null){inp.style.borderColor='#d33';e.date=v;}else{inp.style.borderColor='';applyDateX(e,'date',v);}}else e[key]=inp.value;};return inp;};
const del=document.createElement('button');del.type='button';del.textContent='✕';del.title='Удалить событие';del.onclick=()=>{_ev.splice(i,1);renderEv();};
const mv=(t,ti,d)=>{const b=document.createElement('button');b.type='button';b.className='mv';b.textContent=t;b.title=ti;b.disabled=i+d<0||i+d>=_ev.length;b.onclick=()=>{[_ev[i],_ev[i+d]]=[_ev[i+d],_ev[i]];renderEv();};return b;};
row.append(sel_,mk('дата или период','date',true),mk('место','place'),mk('описание','text'),mv('▲','Поднять выше',-1),mv('▼','Опустить ниже',1),del);list.appendChild(row);});
const sb=$('#xEvSort');if(sb)sb.style.display=_ev.length>1?'':'none';}
{const add=$('#xEvAdd');if(add&&!$('#xEvSort')){const b=document.createElement('button');b.type='button';b.id='xEvSort';b.textContent='Упорядочить по датам';b.title='Один раз расставить события по датам. Дальше порядок меняете вы сами кнопками ▲ ▼';b.style.cssText='padding:2px 8px;cursor:pointer;margin-left:6px';b.onclick=()=>{const k=e=>/^\d/.test(e.date||'')?e.date:'~'+(e.date||'');_ev=_ev.map((e,i)=>[e,i]).sort((a,b)=>k(a[0]).localeCompare(k(b[0]))||a[1]-b[1]).map(x=>x[0]);renderEv();};add.after(b);}}
function cfSync(){try{const l=cfList(),have=new Set(l);let ch=false;for(const p of people.values())for(const k of Object.keys(p.custom||{}))if(!have.has(k)){l.push(k);have.add(k);ch=true;}if(ch)localStorage.setItem('customFields',JSON.stringify(l));}catch(e){}}
{const _la=loadAll;loadAll=async function(){const r=await _la.apply(this,arguments);cfSync();return r;};}
let _cx={};function xBind(data){_cx={...(data.custom||{})};$('#xTags').value=(data.tags||[]).join(', ');const box=$('#xCustom');box.innerHTML='';
for(const f of cfList()){const row=document.createElement('div');row.className='row';const l=document.createElement('label');l.textContent=f;const i=document.createElement('input');i.dataset.cf=f;i.value=(data.custom||{})[f]||'';row.append(l,i);box.appendChild(row);}
_ev=(data.events||[]).map(e=>({...e}));renderEv();}
function xCollect(){const tags=$('#xTags').value.split(',').map(s=>s.trim()).filter(Boolean),custom={..._cx};document.querySelectorAll('#xCustom input').forEach(i=>{if(i.value.trim())custom[i.dataset.cf]=i.value.trim();else delete custom[i.dataset.cf];});
return{tags:[...new Set(tags)],custom,events:_ev.filter(e=>e.date||e.place||e.text)};}
$('#xEvAdd').onclick=()=>{_ev.push({type:'Работа',date:'',place:'',text:''});renderEv();};
const _oe=openEditor;openEditor=function(data,pid){xBind(data);return _oe(data,pid).then(o=>o?Object.assign(o,xCollect()):o);};
const _ie=infoExtra;infoExtra=function(el,p,add){_ie(el,p,add);
const imgsIt=(p.gallery||[]).filter(g=>(g.mime||'').startsWith('image/'));[...el.querySelectorAll('.gal img')].forEach((im,i)=>{if(imgsIt[i]&&imgsIt[i].cap)im.title=imgsIt[i].cap;});
if((p.tags||[]).length){add('div','Метки','k');add('div',p.tags.join(', '));}
for(const f of cfList())if((p.custom||{})[f]){add('div',f,'k');add('div',p.custom[f]);}
};
const _mp=mergePeople;mergePeople=async function(a,b){const k=people.get(a),d=people.get(b);if(k&&d){k.events=[...(k.events||[]),...(d.events||[])];k.tags=[...new Set([...(k.tags||[]),...(d.tags||[])])];k.custom={...(d.custom||{}),...(k.custom||{})};}return _mp(a,b);};
galleryBind=function(data,api){_gal=(data.gallery||[]).map(x=>({...x}));const list=$('#galList'),msg=$('#galMsg');msg.textContent='';
const render=()=>{list.innerHTML='';_gal.forEach((it,i)=>{const row=document.createElement('div');row.className='g';const isImg=(it.mime||'').startsWith('image/');let th;
if(isImg){th=document.createElement('img');th.src=it.data;}else{th=document.createElement('div');th.className='doc';th.textContent=((it.name.split('.').pop())||'файл').slice(0,4).toUpperCase();}th.style.cursor='zoom-in';th.title='Открыть для просмотра';th.onclick=()=>openViewer(_gal,i);
const nm=document.createElement('span');nm.className='nm';nm.textContent=(it.cap?it.cap+' — ':'')+it.name;nm.title=(it.cap?it.cap+'\n':'')+it.name;row.append(th,nm);
const btn=(t,tt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.title=tt;b.onclick=fn;row.appendChild(b);};
btn('✎','Подпись: кто на снимке, год, где',async()=>{const v=await askInput('Подпись к файлу (кто, когда, где):',it.cap||'',{ok:'Сохранить'});if(v!==null){it.cap=v.trim();render();}});
if(isImg)btn('★','Сделать главным фото карточки',async()=>{api.setPhoto(await shrinkData(it.data,600));msg.style.color='#2a7';msg.textContent='Главное фото заменено';});
btn('↗','Открыть для просмотра',()=>openViewer(_gal,i));btn('↓','Скачать',()=>downloadItem(it));btn('✕','Убрать из карточки',()=>{_gal.splice(i,1);render();});list.appendChild(row);});};
render();$('#galAdd').onclick=()=>$('#galFile').click();
$('#galFile').onchange=async e=>{msg.style.color='#d33';msg.textContent='';
for(const f of e.target.files){if(f.size>8*1048576){msg.textContent='«'+f.name+'» больше 8 МБ — пропущен';continue;}
try{let data,mime=f.type||'application/octet-stream';if(mime.startsWith('image/')&&mime!=='image/svg+xml'&&mime!=='image/gif'){data=await resizeImage(f,1400);mime='image/jpeg';}else data=await readDataUrl(f);_gal.push({name:f.name,mime,size:f.size,data,cap:''});}
catch(err){msg.textContent='Не удалось прочитать «'+f.name+'»';}}
e.target.value='';render();};};

/* ===== Метки и фильтр, подсветка «только ветка» ===== */
var hlHide=false;function hlDim(){return hlHide?0:.15;}
const _sh=setHl;setHl=function(m,r){hlHide=false;$('#hlOnly').textContent='Только ветка';_sh(m,r);};
clearHl=function(){hl=null;hlHide=false;$('#hlOnly').textContent='Только ветка';$('#hlbar').style.display='none';draw();};$('#hlX').onclick=()=>clearHl();
$('#hlOnly').onclick=()=>{hlHide=!hlHide;$('#hlOnly').textContent=hlHide?'Показать всех':'Только ветка';draw();};
function setHlSet(label,set){hl={mode:'tag',root:label,set};hlHide=false;$('#hlOnly').textContent='Только ветка';$('#hlTxt').textContent=label+' ('+set.size+' чел.)';$('#hlbar').style.display='block';draw();}
$('#bTags').onclick=()=>{const cnt=new Map();for(const p of people.values())for(const t of p.tags||[])cnt.set(t,(cnt.get(t)||0)+1);const s=$('#tgSel');s.innerHTML='';
for(const[t,n]of[...cnt].sort((a,b)=>a[0].localeCompare(b[0],'ru'))){const o=document.createElement('option');o.value=t;o.textContent=t+' ('+n+')';s.appendChild(o);}
$('#tgMsg').textContent=cnt.size?'':'Меток пока нет: впишите их в карточке человека (поле «Метки», через запятую).';$('#tgOk').disabled=!cnt.size;
const d=$('#tgdlg');d.returnValue='';d.onclose=()=>{if(d.returnValue!=='ok'||!s.value)return;const t=s.value;setHlSet('Метка «'+t+'»',new Set([...people.values()].filter(p=>(p.tags||[]).includes(t)).map(p=>p.id)));};d.showModal();};

/* ===== Проверка данных ===== */
function checkData(){const out=[],today=new Date().toISOString().slice(0,10),nm=id=>'«'+fullName(people.get(id))+'»',add=(id,sev,t)=>out.push({id,sev,t});
for(const p of people.values()){
if(p.birth&&p.death&&cmpDate(p.death,p.birth)<0)add(p.id,'err',nm(p.id)+': дата смерти раньше даты рождения');
const ag=(p.birth&&p.death)?ageYears(p.birth,p.death):null;if(ag&&ag.n>115)add(p.id,'warn',nm(p.id)+': прожил(а) '+ag.n+' лет — проверьте даты');
if(p.birth&&cmpDate(today,p.birth)<0)add(p.id,'err',nm(p.id)+': дата рождения в будущем');
if(p.death&&cmpDate(today,p.death)<0)add(p.id,'err',nm(p.id)+': дата смерти в будущем');
if(parentsOf(p.id).length>2)add(p.id,'info',nm(p.id)+': указано родителей: '+parentsOf(p.id).length);
for(const e of p.events||[]){if(e.date&&p.birth&&cmpDate(e.date,p.birth)<0)add(p.id,'err',nm(p.id)+': событие «'+e.type+'» раньше рождения');
if(e.date&&p.death&&cmpDate(p.death,e.date)<0&&e.type!=='Другое')add(p.id,'warn',nm(p.id)+': событие «'+e.type+'» после смерти');}
const seen=new Set(),st=[...parentsOf(p.id)];let bad=false;while(st.length){const x=st.pop();if(x===p.id){bad=true;break;}if(seen.has(x))continue;seen.add(x);st.push(...parentsOf(x));}
if(bad)add(p.id,'err',nm(p.id)+': человек оказался собственным предком (цикл в связях)');}
for(const r of rels){
if(r.kind==='parent'){const a=people.get(r.a),c=people.get(r.b);if(!a||!c)continue;const ya=dparts(a.birth),yc=dparts(c.birth);
if(a.birth&&c.birth&&ya&&yc){if(cmpDate(c.birth,a.birth)<0)add(c.id,'err',nm(c.id)+' родился раньше своего родителя '+nm(a.id));
else if(yc[0]-ya[0]<14)add(c.id,'warn',nm(c.id)+': родителю '+nm(a.id)+' на момент рождения ~'+(yc[0]-ya[0])+' лет');
else if(a.gender==='Ж'&&yc[0]-ya[0]>55)add(c.id,'warn',nm(c.id)+': матери '+nm(a.id)+' на момент рождения ~'+(yc[0]-ya[0])+' лет');}
if(a.death&&c.birth){const yd=dparts(a.death);if(a.gender==='Ж'&&cmpDate(a.death,c.birth)<0)add(c.id,'err',nm(c.id)+' родился после смерти матери '+nm(a.id));
else if(a.gender!=='Ж'&&yd&&yc&&yc[0]-yd[0]>1)add(c.id,'err',nm(c.id)+' родился более чем через год после смерти отца '+nm(a.id));}}
if(r.kind==='spouse'){const a=people.get(r.a),b=people.get(r.b);if(!a||!b)continue;const t=nm(a.id)+' и '+nm(b.id);
for(const x of[a,b]){if(r.start&&x.birth&&cmpDate(r.start,x.birth)<0)add(x.id,'err','Союз '+t+' начался раньше рождения '+nm(x.id));
const ys=dparts(r.start),yb=dparts(x.birth);if(ys&&yb&&r.start&&x.birth&&ys[0]-yb[0]<14&&cmpDate(r.start,x.birth)>=0)add(x.id,'warn','Союз '+t+': '+nm(x.id)+' на момент начала ~'+(ys[0]-yb[0])+' лет');
if(r.start&&x.death&&cmpDate(x.death,r.start)<0)add(x.id,'err','Союз '+t+' начался после смерти '+nm(x.id));}
if(r.start&&r.end&&cmpDate(r.end,r.start)<0)add(a.id,'err','Союз '+t+': конец раньше начала');}}
const w={err:0,warn:1,info:2};return out.sort((x,y)=>w[x.sev]-w[y.sev]);}
$('#bCheck').onclick=()=>{const list=checkData(),box=$('#ckList');box.innerHTML='';const n={err:0,warn:0,info:0};list.forEach(i=>n[i.sev]++);
$('#ckSum').textContent=list.length?`Найдено: ошибок ${n.err}, предупреждений ${n.warn}, заметок ${n.info}. Клик по строке покажет карточку.`:'Проблем не найдено: даты и связи выглядят согласованно.';
for(const i of list){const d=document.createElement('div');d.className='dup';d.style.cursor='pointer';d.textContent=(i.sev==='err'?'⛔ ':i.sev==='warn'?'⚠ ':'ℹ ')+i.t;d.onclick=()=>{$('#ckdlg').close();centerOn(i.id);};box.appendChild(d);}$('#ckdlg').showModal();};

