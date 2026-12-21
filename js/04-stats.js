/* ===== Статистика ===== */
function openStats(){const ps=[...people.values()],B=$('#stBody');B.innerHTML='';
if(!ps.length){B.textContent='Древо пока пустое';$('#stdlg').showModal();return;}
const sec=(t,rows)=>{const h4=document.createElement('h4');h4.textContent=t;B.appendChild(h4);const tb=document.createElement('table');for(const[k,v]of rows){const tr=tb.insertRow();tr.insertCell().textContent=k;tr.insertCell().textContent=v;}B.appendChild(tb);};
const pct=n=>Math.round(100*n/ps.length)+'%';const by=p=>+((p.birth||'').slice(0,4))||0;
const m=ps.filter(p=>p.gender==='М').length,f=ps.filter(p=>p.gender==='Ж').length;
const gen=computeGen(),gens=Math.max(...gen.values())+1;
sec('Общее',[['Людей',ps.length+' (М: '+m+', Ж: '+f+', не указан: '+(ps.length-m-f)+')'],['Поколений (максимум)',gens],['С датой смерти',ps.filter(p=>p.death).length],['Фото в карточках',ps.filter(p=>p.photo).length],['Файлов и документов',ps.reduce((s,p)=>s+(p.gallery||[]).length,0)]]);
const sp=rels.filter(r=>r.kind==='spouse'),parentsWith=new Map();for(const r of rels)if(r.kind==='parent')parentsWith.set(r.a,(parentsWith.get(r.a)||0)+1);
const avgCh=parentsWith.size?([...parentsWith.values()].reduce((a,b)=>a+b,0)/parentsWith.size).toFixed(1):'—';
sec('Семьи',[['Союзов',sp.length+' (в браке: '+sp.filter(r=>(r.status||'married')==='married').length+', разведены: '+sp.filter(r=>r.status==='divorced').length+')'],['Родителей с детьми',parentsWith.size],['Детей на одного родителя (в среднем)',avgCh],['Больше всего детей',(()=>{let best=null;for(const[id,n]of parentsWith)if(!best||n>best.n)best={id,n};return best?fullName(people.get(best.id))+' — '+best.n:'—';})()]]);
const withY=ps.filter(by).sort((a,b)=>by(a)-by(b));const life=ps.map(p=>({p,ag:p.death?ageYears(p.birth,p.death):null})).filter(x=>x.ag);
const avg=life.length?(life.reduce((s,x)=>s+x.ag.n,0)/life.length).toFixed(1)+' лет (по '+life.length+' чел.)':'—';
const lm=life.length?life.reduce((a,b)=>b.ag.n>a.ag.n?b:a):null;
sec('Годы жизни',[['Самый ранний год рождения',withY.length?by(withY[0])+' — '+fullName(withY[0]):'—'],['Самый поздний год рождения',withY.length?by(withY[withY.length-1])+' — '+fullName(withY[withY.length-1]):'—'],['Средняя продолжительность жизни',avg],['Дольше всех прожил(а)',lm?fullName(lm.p)+' — '+lm.ag.n+' '+yearsWord(lm.ag.n):'—']]);
const top=(arr,n)=>{const c=new Map();for(const x of arr){if(!x)continue;const k=x.toLowerCase().replace(/ё/g,'е');if(!c.has(k))c.set(k,{n:0,name:x});c.get(k).n++;}return[...c.values()].sort((a,b)=>b.n-a.n).slice(0,n).map(x=>[x.name,x.n]);};
const ts=top(ps.map(p=>p.last),5);if(ts.length)sec('Частые фамилии',ts);
const tp=top(ps.map(p=>(p.place||'').split(',')[0].trim()),5);if(tp.length)sec('Частые места рождения',tp);
sec('Полнота данных',[['Известна дата рождения',pct(ps.filter(p=>p.birth).length)],['Полная дата рождения (день, месяц, год)',pct(ps.filter(p=>/^\d{4}-\d{2}-\d{2}$/.test(p.birth||'')).length)],['Указано место рождения',pct(ps.filter(p=>p.place).length)],['Есть фото',pct(ps.filter(p=>p.photo).length)],['Указан источник',pct(ps.filter(p=>p.birthSrc||p.deathSrc||p.sources).length)]]);
$('#stdlg').showModal();}
$('#bStats').onclick=openStats;

/* ===== Дубликаты ===== */
const norm=s=>(s||'').toLowerCase().replace(/ё/g,'е').trim();
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);let prev=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}return prev[n];}
const dupKey=()=>'dupIgnore2:'+(localStorage.getItem('curDb')||'familytree');
const dupU=()=>{try{const a=JSON.parse(localStorage.getItem(dupKey())||'[]');return Array.isArray(a)?a.filter(s=>typeof s==='string'):[];}catch(e){return[];}};
const uidOfP=p=>p.uid||('L'+p.id);
function dupMigrate(){const mk='dupMig:'+(localStorage.getItem('curDb')||'familytree');if(localStorage.getItem(mk)||!people.size)return;let old=[];try{old=JSON.parse(localStorage.getItem('dupIgnore')||'[]');}catch(e){}const u=new Set(dupU());for(const s of old){const m=/^(\d+)-(\d+)$/.exec(s);if(!m)continue;const a=people.get(+m[1]),b=people.get(+m[2]);if(a&&b)u.add([uidOfP(a),uidOfP(b)].sort().join('|'));}localStorage.setItem(dupKey(),JSON.stringify([...u]));localStorage.setItem(mk,'1');}
const dupIgnore=()=>{dupMigrate();const byU=new Map([...people.values()].map(p=>[uidOfP(p),p.id]));const out=new Set();for(const s of dupU()){const[x,y]=s.split('|'),a=byU.get(x),b=byU.get(y);if(a&&b){out.add(a+'-'+b);out.add(b+'-'+a);}}return out;};
function dupIgnoreAdd(a,b){const u=new Set(dupU());u.add([uidOfP(a),uidOfP(b)].sort().join('|'));localStorage.setItem(dupKey(),JSON.stringify([...u]));}
function findDups(){const arr=[...people.values()],ig=dupIgnore(),out=[];
for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++){const a=arr[i],b=arr[j];if(ig.has(a.id+'-'+b.id))continue;
const fa=norm(a.first),fb=norm(b.first),la=norm(a.last),lb=norm(b.last);if(!fa||!fb)continue;
if(rels.some(r=>(r.a===a.id&&r.b===b.id)||(r.a===b.id&&r.b===a.id)))continue;
const lastEq=(la&&la===lb)||(la&&norm(b.maiden)===la)||(lb&&norm(a.maiden)===lb),firstEq=fa===fb,firstNear=!firstEq&&lev(fa,fb)<=1,lastNear=!lastEq&&la&&lb&&lev(la,lb)<=1;
let score=0;const why=[];if(firstEq&&lastEq){score=3;why.push('совпадают имя и фамилия');}else if((firstEq&&lastNear)||(firstNear&&lastEq)){score=2;why.push('имя или фамилия отличаются на 1 букву');}else continue;
const ma=norm(a.middle),mb=norm(b.middle);if(ma&&mb&&ma!==mb&&lev(ma,mb)>1)continue;
const ya=+(a.birth||'').slice(0,4)||0,yb=+(b.birth||'').slice(0,4)||0;
if(ya&&yb){if(Math.abs(ya-yb)>1)continue;if(ya===yb){score+=2;why.push('год рождения совпадает');}}else why.push('год рождения указан не у обоих');
out.push({a,b,score,why});}
return out.sort((x,y)=>y.score-x.score).slice(0,60);}
async function mergePeople(keepId,dropId){const k=people.get(keepId),d=people.get(dropId);if(!k||!d)return;
for(const f of['birth','death'])if(!k[f]&&d[f])for(const s of['Q','2','J','2J'])if(d[f+s])k[f+s]=d[f+s];
if(d.alt&&d.alt.length){const have=new Set((k.alt||[]).map(a=>norm(a.n)));k.alt=[...(k.alt||[]),...d.alt.filter(a=>a.n&&!have.has(norm(a.n)))];}
for(const f of[...FIELDS,'gender','photo'])if(!k[f]&&d[f])k[f]=d[f];
if(d.notes&&d.notes!==k.notes)k.notes=[k.notes,d.notes].filter(Boolean).join('\n');
k.gallery=[...(k.gallery||[]),...(d.gallery||[])];
for(const r of rels.filter(r=>r.a===dropId||r.b===dropId)){const other=r.a===dropId?r.b:r.a;if(other===keepId)continue;
let nr;if(r.kind==='parent'){const na=r.a===dropId?keepId:r.a,nb=r.b===dropId?keepId:r.b;await addRel(na,nb,'parent');nr=rels.find(x=>x.kind==='parent'&&x.a===na&&x.b===nb);}
else{await addRel(keepId,other,'spouse');nr=spouseRel(keepId,other);}
if(nr){for(const f of['status','start','end','src'])if(r[f]&&!nr[f])nr[f]=r[f];await tx('rels','readwrite',s=>s.put(nr));}}
await savePerson(k);await deletePerson(dropId);sel=keepId;draw();}
function openDups(){const box=$('#dList');box.innerHTML='';const list=findDups();
if(!list.length){box.textContent='Похожих карточек не найдено.';}
for(const d of list){const el=document.createElement('div');el.className='dup';const t=document.createElement('div');
const nm=p=>fullName(p)+(p.birth?' ('+fdp(p,'birth')+')':'');t.textContent=nm(d.a)+'  ≈  '+nm(d.b);el.appendChild(t);
const w=document.createElement('div');w.style.opacity='.7';w.textContent=d.why.join('; ');el.appendChild(w);
const btn=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=fn;el.appendChild(b);};
btn('Показать 1',()=>{$('#ddlg').close();centerOn(d.a.id);});btn('Показать 2',()=>{$('#ddlg').close();centerOn(d.b.id);});
btn('Оставить 1, слить 2',async()=>{if(await askBox('Объединить: оставить «'+fullName(d.a)+'», вторую карточку удалить, перенеся её связи и данные?',{ok:'Объединить',danger:true})){await mergePeople(d.a.id,d.b.id);openDups();}});
btn('Оставить 2, слить 1',async()=>{if(await askBox('Объединить: оставить «'+fullName(d.b)+'», первую карточку удалить, перенеся её связи и данные?',{ok:'Объединить',danger:true})){await mergePeople(d.b.id,d.a.id);openDups();}});
btn('Это разные люди',()=>{dupIgnoreAdd(d.a,d.b);openDups();});
box.appendChild(el);}
if(!$('#ddlg').open)$('#ddlg').showModal();}
$('#bDup').onclick=openDups;

