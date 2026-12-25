/* ===== v6.3: справочник мест — старые и новые названия ===== */
const PL_DICT=[
['Петроград','Санкт-Петербург',1914,1924],['Ленинград','Санкт-Петербург',1924,1991],
['Царицын','Волгоград',0,1925],['Сталинград','Волгоград',1925,1961],
['Горький','Нижний Новгород',1932,1990],['Куйбышев','Самара',1935,1991],['Свердловск','Екатеринбург',1924,1991],
['Молотов','Пермь',1940,1957],['Калинин','Тверь',1931,1990],['Вятка','Киров',0,1934],['Симбирск','Ульяновск',0,1924],
['Чкалов','Оренбург',1938,1957],['Щербаков','Рыбинск',1946,1957],['Екатеринодар','Краснодар',0,1920],
['Ворошиловск','Ставрополь',1935,1943],['Новониколаевск','Новосибирск',0,1926],['Верхнеудинск','Улан-Удэ',0,1934],
['Ямбург','Кингисепп',0,1922],['Троцк','Гатчина',1923,1929],['Красногвардейск','Гатчина',1929,1944],
['Царское Село','Пушкин',0,1918],['Детское Село','Пушкин',1918,1937],
['Кёнигсберг','Калининград',0,1946],['Тильзит','Советск',0,1946],['Инстербург','Черняховск',0,1946],['Гумбиннен','Гусев',0,1946],['Пиллау','Балтийск',0,1946],
['Елисаветград','Кропивницкий',0,1924],['Зиновьевск','Кропивницкий',1924,1934],['Кировоград','Кропивницкий',1939,2016],
['Екатеринослав','Днепр',0,1926],['Днепропетровск','Днепр',1926,2016],['Юзовка','Донецк',0,1924],['Сталино','Донецк',1924,1961],
['Ворошиловград','Луганск',0,0],['Жданов','Мариуполь',1948,1989],['Станислав','Ивано-Франковск',0,1962],['Станиславов','Ивано-Франковск',0,1962],
['Лемберг','Львов',0,0],['Аккерман','Белгород-Днестровский',0,1944],
['Вильна','Вильнюс',0,0],['Вильно','Вильнюс',0,0],['Ковно','Каунас',0,0],['Динабург','Даугавпилс',0,1893],['Двинск','Даугавпилс',1893,1920],
['Ревель','Таллин',0,1918],['Дерпт','Тарту',0,1893],['Юрьев','Тарту',1893,1919],['Митава','Елгава',0,0],['Либава','Лиепая',0,0],['Венден','Цесис',0,0],['Пернов','Пярну',0,0],['Брест-Литовск','Брест',0,0],
['Тифлис','Тбилиси',0,1936],['Эривань','Ереван',0,1936],['Александрополь','Гюмри',0,1924],['Ленинакан','Гюмри',1924,1990],
['Елизаветполь','Гянджа',0,1935],['Кировабад','Гянджа',1935,1989],['Верный','Алматы',0,1921],['Алма-Ата','Алматы',1921,1993],
['Пишпек','Бишкек',0,1926],['Фрунзе','Бишкек',1926,1991],['Ходжент','Худжанд',0,1936],['Ленинабад','Худжанд',1936,1991],
['Сталинабад','Душанбе',1929,1961],['Акмолинск','Астана',0,1961],['Целиноград','Астана',1961,1992],['Гурьев','Атырау',0,1991],
['Данциг','Гданьск',0,1945],['Бреславль','Вроцлав',0,1945],['Штеттин','Щецин',0,1945],['Позен','Познань',0,1919],['Бромберг','Быдгощ',0,0],['Торн','Торунь',0,0],
['Константинополь','Стамбул',0,1930],['Смирна','Измир',0,1930],['Ангора','Анкара',0,1930]];
const plKey=()=>'placeDir:'+(localStorage.getItem('curDb')||'familytree');
const plNorm=s=>String(s==null?'':s).toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();
function plDir(){try{const a=JSON.parse(localStorage.getItem(plKey())||'[]');return Array.isArray(a)?a.filter(r=>r&&typeof r.n==='string'&&r.n.trim()):[];}catch(e){return[];}}
function plSave(a){try{localStorage.setItem(plKey(),JSON.stringify(a));}catch(e){}try{wrote();}catch(e){}}
function plIndex(){const m=new Map();for(const r of plDir()){const k=plNorm(r.n);if(k&&!m.has(k))m.set(k,r);for(const a of r.al||[]){const q=plNorm(a);if(q&&!m.has(q))m.set(q,r);}}return m;}
function plFind(s){const k=plNorm(s);return k?plIndex().get(k)||null:null;}
function plShow(s){if(!s)return s;const r=plFind(s);return r&&r.now&&plNorm(r.now)!==plNorm(s)?s+' (ныне '+r.now+')':s;}
function plSrch(s){const r=plFind(s);return r?[s,r.n,r.now,...(r.al||[])].filter(Boolean).join(' '):s;}
function plGedNote(s){const r=s&&plFind(s);return r&&r.now&&plNorm(r.now)!==plNorm(s)?'Ныне: '+r.now:'';}
const PL_MAP=new Map(PL_DICT.map(x=>[plNorm(x[0]),x]));
const plPer=(a,b)=>a&&b?a+'–'+b:a?'с '+a:b?'до '+b:'';
function plHint(s){const parts=String(s||'').split(',');for(let i=0;i<parts.length;i++){const k=plNorm(parts[i]).replace(/^(г\.|гор\.|город)\s*/,'');const x=PL_MAP.get(k);if(x){const np=parts.map(t=>t.trim());np[i]=x[1];const now=np.join(', ');if(plNorm(now)!==plNorm(s))return{old:x[0],now,per:plPer(x[2],x[3])};}}return null;}
async function plRewrite(from,to){let n=0;for(const p of people.values()){let ch=false;for(const k of['place','deathPlace','burial'])if(p[k]&&from.has(plNorm(p[k]))&&p[k]!==to){p[k]=to;ch=true;n++;}
const ev=(p.events||[]).map(e=>{if(e.place&&from.has(plNorm(e.place))&&e.place!==to){ch=true;n++;return{...e,place:to};}return e;});if(ch){p.events=ev;await savePerson(p);}}return n;}
const plUniq=(arr,except)=>{const seen=new Set([plNorm(except)]);return arr.filter(s=>{const k=plNorm(s);if(!k||seen.has(k))return false;seen.add(k);return true;});};
async function plRename(g,to){to=to.trim();if(!to)return 0;const olds=[g.name,...g.vars.keys()];const n=await plRewrite(new Set(olds.map(plNorm)),to);
const a=plDir(),r=g.rec&&a.find(x=>plNorm(x.n)===plNorm(g.rec.n)),tgt=a.find(x=>plNorm(x.n)===plNorm(to)&&x!==r);
if(tgt){if(r){tgt.now=tgt.now||r.now;tgt.reg=tgt.reg||r.reg;if(!tgt.mapq&&r.mapq)tgt.mapq=r.mapq;if(!tgt.ll&&r.ll)tgt.ll=r.ll;tgt.note=[tgt.note,r.note].filter(Boolean).join('\n');tgt.al=plUniq([...(tgt.al||[]),...(r.al||[]),...olds],tgt.n);a.splice(a.indexOf(r),1);}else tgt.al=plUniq([...(tgt.al||[]),...olds],tgt.n);}
else if(r){r.n=to;r.al=plUniq([...(r.al||[]),...olds],to);}
else a.push({n:to,now:'',reg:'',al:plUniq(olds,to),note:''});
plSave(a);return n;}
function plParseLL(t){t=String(t||'').trim();if(!t)return null;const n=(t.match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>+x.replace(',','.'));if(n.length!==2||n.some(x=>!isFinite(x))||Math.abs(n[0])>90||Math.abs(n[1])>180)return false;return[n[0],n[1]];}
function plPut(name,rec,v){const a=plDir(),r0=rec&&a.find(x=>plNorm(x.n)===plNorm(rec.n));
if(v==='del'){if(r0)a.splice(a.indexOf(r0),1);plSave(a);return;}
const al=plUniq(v.al.map(s=>s.trim()),name),ll=plParseLL(v.llt)||null,mq=(v.mapq||'').trim(),empty=!v.now.trim()&&!v.reg.trim()&&!v.note.trim()&&!al.length&&!ll&&!mq;let r=r0;
if(!r){if(empty)return;r={n:name};a.push(r);}
r.now=v.now.trim();r.reg=v.reg.trim();r.al=al;r.note=v.note.trim();if(mq)r.mapq=mq;else delete r.mapq;if(ll)r.ll=ll;else delete r.ll;if(empty)a.splice(a.indexOf(r),1);plSave(a);}
function plEditDlg(name,rec,pre){return new Promise(res=>{const d=__mkAskDlg();d.style.maxWidth='min(520px,94vw)';
const T=document.createElement('div');T.style.cssText='font-weight:700;margin-bottom:6px;overflow-wrap:anywhere';T.textContent='Место: '+name;d.appendChild(T);
const mk=(lab,el,val)=>{const w=document.createElement('label');w.style.cssText='display:block;margin:8px 0 2px;font-size:13px;opacity:.85';w.textContent=lab;el.style.cssText='width:100%;box-sizing:border-box;font:inherit;padding:6px';el.value=val||'';d.append(w,el);return el;};
const now=mk('Ныне называется (как показывать рядом: «… (ныне …)»)',document.createElement('input'),pre&&pre.now!=null?pre.now:(rec&&rec.now));
const reg=mk('Губерния, уезд, район (по документам)',document.createElement('input'),rec&&rec.reg);
const al=mk('Другие написания этого места, по одному в строке',document.createElement('textarea'),((rec&&rec.al)||[]).join('\n'));al.rows=3;
const nt=mk('Заметка',document.createElement('textarea'),rec&&rec.note);nt.rows=2;
const mq=mk('Искать на карте как (если места уже нет или название изменилось, например ближайший город)',document.createElement('input'),rec&&rec.mapq);
const lt=mk('Или координаты: широта, долгота (например 55.7558, 37.6173), они важнее названия',document.createElement('input'),rec&&rec.ll?rec.ll.join(', '):'');
const er=document.createElement('div');er.style.cssText='color:#b3261e;font-size:13px;min-height:1em;margin-top:4px';d.appendChild(er);
const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px';
const no=document.createElement('button'),yes=document.createElement('button'),del=document.createElement('button');[no,yes,del].forEach(b=>b.type='button');no.textContent='Отмена';yes.textContent='Сохранить';del.textContent='Удалить запись';__askBtns(no,yes);__askBtns(del,del);del.style.color='#b3261e';
let done=false;const fin=v=>{if(done)return;done=true;try{d.close();}catch(e){}d.remove();res(v);};
no.onclick=()=>fin(null);del.onclick=()=>fin('del');yes.onclick=()=>{if(lt.value.trim()&&!plParseLL(lt.value)){er.textContent='Координаты: два числа, например 55.7558, 37.6173';lt.focus();return;}fin({now:now.value,reg:reg.value,al:al.value.split(/\r?\n/),note:nt.value,mapq:mq.value,llt:lt.value});};
d.addEventListener('cancel',e=>{e.preventDefault();fin(null);});d.addEventListener('keydown',e=>e.stopPropagation());
row.append(...(rec?[del]:[]),no,yes);d.appendChild(row);document.body.appendChild(d);try{d.showModal();}catch(e){d.setAttribute('open','');}now.focus();});}
function plCollect(){const m=new Map();const add=(s,p,k)=>{s=(s||'').trim();if(!s)return;const rec=plFind(s),key=rec?'r:'+plNorm(rec.n):'s:'+plNorm(s);let g=m.get(key);if(!g){g={name:rec?rec.n:s,rec,vars:new Map(),items:[]};m.set(key,g);}g.vars.set(s,(g.vars.get(s)||0)+1);g.items.push([p,k]);};
for(const p of people.values()){add(p.place,p,'рожд.');add(p.deathPlace,p,'смерть');add(p.burial,p,'захор.');for(const e of p.events||[])add(e.place,p,e.type||'событие');}
for(const r of plDir()){const key='r:'+plNorm(r.n);if(!m.has(key))m.set(key,{name:r.n,rec:r,vars:new Map(),items:[]});}
return[...m.values()];}
function plRender(){const box=$('#plList'),q=plNorm($('#plQ').value);box.innerHTML='';let gs=plCollect();
if(q)gs=gs.filter(g=>plNorm([g.name,g.rec&&g.rec.now,g.rec&&g.rec.reg,...(g.rec&&g.rec.al||[]),...g.vars.keys()].join(' ')).includes(q));
gs.sort((a,b)=>b.items.length-a.items.length||a.name.localeCompare(b.name,'ru'));
if(!gs.length){box.textContent=q?'Ничего не найдено.':'Места пока не указаны.';return;}
const line=(d,t,st)=>{const x=document.createElement('div');x.textContent=t;x.style.cssText='font-size:13px;margin-top:2px;'+(st||'');d.appendChild(x);return x;};
const btn=(d,t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=async()=>{await fn();plRender();};d.appendChild(b);return b;};
for(const g of gs){const d=document.createElement('div');d.className='dup';const t=document.createElement('b');t.textContent=g.name+' — '+g.items.length;d.appendChild(t);const r=g.rec;
if(r&&r.now)line(d,'ныне: '+r.now,'font-weight:600');if(r&&r.reg)line(d,'Губерния, уезд, район: '+r.reg);if(r&&(r.ll||r.mapq))line(d,'На карте: '+(r.ll?'координаты '+r.ll.join(', '):'искать как «'+r.mapq+'»'));if(r&&r.note)line(d,r.note,'opacity:.8;white-space:pre-line');
const other=[...g.vars].filter(([s])=>s!==g.name);
if(other.length){line(d,'В карточках также написано: '+other.map(([s,n])=>'«'+s+'» ×'+n).join(', '));btn(d,'Привести к «'+g.name+'»',async()=>{if(!await askBox('Заменить в карточках все эти написания на «'+g.name+'»?\nЗаписей: '+other.reduce((s,x)=>s+x[1],0)+'.',{ok:'Заменить'}))return;const n=await plRename(g,g.name);toast('Заменено записей: '+n,2500);});}
if(g.items.length)line(d,g.items.slice(0,6).map(([p,k])=>fullName(p)+' ('+k+')').join('; ')+(g.items.length>6?' …':''),'opacity:.8');else line(d,'В карточках не используется.','opacity:.7');
const h=!(r&&r.now)&&plHint(g.name);if(h)line(d,'Подсказка: «'+h.old+'»'+(h.per?' ('+h.per+')':'')+' — ныне «'+h.now+'». Совпадение по названию, проверьте, тот ли это город.','opacity:.85;font-style:italic');
if(h)btn(d,'Принять…',async()=>{const v=await plEditDlg(g.name,r,{now:h.now});if(v)plPut(g.name,r,v);});
btn(d,'Изменить…',async()=>{const v=await plEditDlg(g.name,r);if(v)plPut(g.name,r,v);});
btn(d,'Переименовать…',async()=>{const to=await askInput('Новое написание для всех карточек.\nЕсли такое место уже есть, они объединятся.',g.name,{ok:'Переименовать'});if(to==null||!to.trim()||to.trim()===g.name)return;const n=await plRename(g,to);toast('Изменено записей: '+n,2500);});
const a=document.createElement('a');a.href=(r&&r.ll)?'https://www.openstreetmap.org/?mlat='+r.ll[0]+'&mlon='+r.ll[1]+'#map=12/'+r.ll[0]+'/'+r.ll[1]:'https://www.openstreetmap.org/search?query='+encodeURIComponent((r&&(r.mapq||r.now))||g.name);a.target='_blank';a.rel='noopener';a.textContent='Показать на карте';a.style.cssText='font-size:13px;margin-left:4px';d.appendChild(a);box.appendChild(d);}}
$('#bPlaces').onclick=()=>{$('#plQ').value='';plRender();$('#pldlg').showModal();};
$('#plQ').oninput=plRender;
{const _bdP=buildData;buildData=function(){const d=_bdP.apply(this,arguments);d.places=plDir();return d;};}
