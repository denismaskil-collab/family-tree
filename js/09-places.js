/* ===== Места ===== */
$('#bPlaces').onclick=()=>{const m=new Map();const add=(pl,p,k)=>{pl=(pl||'').trim();if(!pl)return;if(!m.has(pl))m.set(pl,[]);m.get(pl).push([p,k]);};
for(const p of people.values()){add(p.place,p,'рожд.');add(p.deathPlace,p,'смерть');add(p.burial,p,'захор.');for(const e of p.events||[])add(e.place,p,e.type);}
const box=$('#plList');box.innerHTML='';if(!m.size)box.textContent='Места пока не указаны.';
for(const[pl,arr]of[...m].sort((a,b)=>b[1].length-a[1].length)){const d=document.createElement('div');d.className='dup';const t=document.createElement('b');t.textContent=pl+' — '+arr.length;d.appendChild(t);
const s=document.createElement('div');s.style.cssText='font-size:13px;opacity:.8';s.textContent=arr.slice(0,6).map(([p,k])=>fullName(p)+' ('+k+')').join('; ')+(arr.length>6?' …':'');d.appendChild(s);
const a=document.createElement('a');a.href='https://www.openstreetmap.org/search?query='+encodeURIComponent(pl);a.target='_blank';a.rel='noopener';a.textContent='Показать на карте';a.style.fontSize='13px';d.appendChild(a);box.appendChild(d);}
$('#pldlg').showModal();};

/* ===== Свои поля ===== */
function renderCf(){const box=$('#cfList');box.innerHTML='';const l=cfList();if(!l.length)box.textContent='Своих полей пока нет.';
l.forEach((f,i)=>{const d=document.createElement('div');d.className='g';d.style.cssText='display:flex;gap:8px;align-items:center;padding:3px 0';const s=document.createElement('span');s.textContent=f;s.style.flex='1';const b=document.createElement('button');b.type='button';b.textContent='✕';b.title='Убрать поле из списка';b.onclick=async()=>{const nm=l[i],have=[...people.values()].filter(p=>(p.custom||{})[nm]);if(have.length){if(!await askBox('Поле «'+nm+'» заполнено у '+have.length+' чел. Убрать поле и стереть эти значения из карточек?',{ok:'Убрать поле',danger:true}))return;for(const p of have){const c={...p.custom};delete c[nm];p.custom=c;await savePerson(p);}}l.splice(i,1);localStorage.setItem('customFields',JSON.stringify(l));renderCf();};d.append(s,b);box.appendChild(d);});}
$('#bFields').onclick=()=>{renderCf();$('#cfName').value='';$('#cfdlg').showModal();};
$('#cfAdd').onclick=()=>{const v=$('#cfName').value.trim();if(!v)return;const l=cfList();if(!l.includes(v))l.push(v);localStorage.setItem('customFields',JSON.stringify(l));$('#cfName').value='';renderCf();};

/* ===== Календарь .ics ===== */
const icsEsc=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
function icsText(incl){const y0=new Date().getFullYear(),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FamilyTree//RU//','CALSCALE:GREGORIAN','X-WR-CALNAME:Семейные даты'],stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';let n=0;
const ev=(uid,date,sum,desc)=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date||'');if(!m)return;const mo=+m[2],d=+m[3];let y=y0;if(mo===2&&d===29)y=y0+((4-y0%4)%4);
L.push('BEGIN:VEVENT','UID:'+uid+'@family-tree','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+String(y).padStart(4,'0')+m[2]+m[3],'RRULE:FREQ=YEARLY','SUMMARY:'+icsEsc(sum),'DESCRIPTION:'+icsEsc(desc),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(sum),'TRIGGER:-PT15H','END:VALARM','END:VEVENT');n++;};
for(const p of people.values()){if(p.birth&&!p.birthQ&&(!isDead(p)||incl))ev('b'+p.id,p.birth,(isDead(p)?'День рождения (памяти): ':'День рождения: ')+fullName(p),'Родился(ась) '+fdp(p,'birth')+(p.place?', '+p.place:''));
if(p.death&&!p.deathQ)ev('d'+p.id,p.death,'День памяти: '+fullName(p),'Умер(ла) '+fdp(p,'death')+(p.deathPlace?', '+p.deathPlace:''));}
for(const r of rels){if(r.kind!=='spouse'||(r.status||'married')!=='married'||r.end||!r.start)continue;const a=people.get(r.a),b=people.get(r.b);if(!a||!b||(!incl&&(isDead(a)||isDead(b))))continue;
ev('w'+r.id,r.start,'Годовщина свадьбы: '+fullName(a)+' и '+fullName(b),'Союз с '+fmtDate(r.start));}
L.push('END:VCALENDAR');return{text:L.join('\r\n')+'\r\n',n};}
$('#bIcs').onclick=async()=>{const incl=await askBox('Включить в календарь дни рождения и годовщины умерших («было бы…»)?\n\nЕсли выбрать «Только живые», дни рождения умерших и годовщины в файл не попадут.',{ok:'Включить',cancel:'Только живые'});const r=icsText(incl);
if(!r.n){toast('Нет событий с полной датой (день, месяц, год)',4000);return;}
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.text],{type:'text/calendar;charset=utf-8'}));a.download='family-dates-'+new Date().toISOString().slice(0,10)+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
toast('Календарь сохранён: событий '+r.n+'. Откройте файл или импортируйте его в Google Календарь / календарь телефона (повторяется каждый год, напоминание за день в 9:00).',8000);};

/* ===== Шифрованный экспорт ===== */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s);};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function deriveKey(pw,salt,iter){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function encryptText(text,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await deriveKey(pw,salt,250000);
const enc=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(text)));return JSON.stringify({app:'family-tree-enc',v:1,kdf:'PBKDF2-SHA256',iter:250000,salt:b64(salt),iv:b64(iv),data:b64(enc)});}
async function decryptText(j,pw){const key=await deriveKey(pw,unb64(j.salt),j.iter||250000);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(j.iv)},key,unb64(j.data)));}
$('#bEnc').onclick=async()=>{if(!window.crypto||!crypto.subtle){toast('Шифрование недоступно в этом режиме браузера (нужен https или открытие файла с диска в Chrome/Edge)',5000);return;}
const pw=await askInput('Придумайте пароль для файла.\nЗабытый пароль восстановить нельзя!','',{type:'password',ok:'Дальше'});if(!pw)return;if(await askInput('Повторите пароль:','',{type:'password',ok:'Зашифровать'})!==pw){toast('Пароли не совпали',3000);return;}
toast('Шифрую…',1500);const out=await encryptText(JSON.stringify(buildData()),pw),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out],{type:'application/json'}));a.download='family-tree-ЗАШИФРОВАНО-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
toast('Зашифрованная копия сохранена. Для загрузки используйте «Импорт» и введите пароль.',6000);};
const _ijt=importJsonText;importJsonText=async function(text,label){try{const j=JSON.parse(text);if(j&&j.app==='family-tree-enc'){const pw=await askInput('Файл зашифрован. Введите пароль:','',{type:'password',ok:'Открыть'});if(!pw)return;try{text=await decryptText(j,pw);}catch(e){toast('Неверный пароль или файл повреждён',4000);return;}}}catch(e){}return _ijt(text,label);};

/* ===== Веер предков ===== */
function fanParents(pid){const ps=parentsOf(pid).map(i=>people.get(i)).filter(Boolean);let f=ps.find(p=>p.gender==='М'),m=ps.find(p=>p.gender==='Ж');const rest=ps.filter(p=>p!==f&&p!==m);if(!f)f=rest.shift();if(!m)m=rest.shift();return[f||null,m||null];}
function fitTxt(g,t,w){if(g.measureText(t).width<=w)return t;while(t.length>1&&g.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…';}
function drawFan(pid){const c=$('#fnCv'),g=c.getContext('2d'),W=c.width,H=c.height,cx=W/2,cy=H-16,r0=72,rw=82,N=5,fs=[15,13,11,10,9,8];
g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';
const cell=(p,gen,idx)=>{const n=1<<gen,a0=Math.PI+idx*Math.PI/n,a1=Math.PI+(idx+1)*Math.PI/n,r1=gen===0?0:r0+(gen-1)*rw,r2=gen===0?r0:r0+gen*rw;
g.beginPath();g.arc(cx,cy,r2,a0,a1);g.arc(cx,cy,r1,a1,a0,true);g.closePath();g.fillStyle=p?({'М':'#dbe9fb','Ж':'#fbe0ea'}[p.gender]||'#eee'):'#f6f6f6';g.fill();g.strokeStyle='#888';g.lineWidth=1;g.stroke();
if(!p)return;const am=(a0+a1)/2,rm=(r1+r2)/2,l1=p.last||p.first||'',l2=p.last?[p.first,p.middle&&p.middle[0]+'.'].filter(Boolean).join(' '):'',dt=[p.birth?p.birth.slice(0,4):(p.birthUnk&&isDead(p)?'?':''),p.death?p.death.slice(0,4):(p.deathUnk?'?':'')].filter(Boolean).join('–');
g.save();g.fillStyle='#111';g.font='bold '+fs[gen]+'px Segoe UI,Arial';
if(gen===0){g.translate(cx,cy-r0*.45);const w=r0*1.7;g.fillText(fitTxt(g,l1,w),0,-fs[0]);g.font=fs[0]-1+'px Segoe UI,Arial';g.fillText(fitTxt(g,l2,w),0,0);g.fillText(dt,0,fs[0]);}
else{g.translate(cx+rm*Math.cos(am),cy+rm*Math.sin(am));let rot=gen<=2?am+Math.PI/2:am;if(gen>2&&Math.cos(am)<0)rot+=Math.PI;if(gen<=2&&Math.sin(am)>0)rot+=Math.PI;g.rotate(rot);
const w=gen<=2?Math.max(60,rm*(a1-a0)*.85):rw-8,f=fs[gen];g.fillText(fitTxt(g,l1,w),0,-f);g.font=f-1+'px Segoe UI,Arial';g.fillText(fitTxt(g,l2,w),0,0);if(gen<4)g.fillText(dt,0,f);}
g.restore();};
const walk=(id,gen,idx)=>{const p=id?people.get(id):null;cell(p,gen,idx);if(p&&gen<N){const[f,m]=fanParents(p.id);walk(f&&f.id,gen+1,idx*2);walk(m&&m.id,gen+1,idx*2+1);}};walk(pid,0,0);}
$('#bFan').onclick=()=>{const ps=[...people.values()].sort((a,b)=>fullName(a).localeCompare(fullName(b),'ru'));if(!ps.length){toast('Древо пустое',2000);return;}const s=$('#fnWho');s.innerHTML='';
for(const p of ps){const o=document.createElement('option');o.value=p.id;o.textContent=fullName(p);s.appendChild(o);}s.value=sel&&people.has(sel)?sel:ps[0].id;$('#fndlg').showModal();drawFan(+s.value);};
$('#fnWho').onchange=()=>drawFan(+$('#fnWho').value);
$('#fnSave').onclick=()=>{$('#fnCv').toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='fan-'+new Date().toISOString().slice(0,10)+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);});};

