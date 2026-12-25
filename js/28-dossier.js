/* ===== v7.0: широкая карточка «Досье», карта места поверх ===== */
function lifeRows(p){const dk=window.__dkey,at=window.__ageTxt,yr=d=>{const m=/^(\d{4})/.exec(d||'');return m?+m[1]:null;},rows=[];
const age=d=>(p.birth&&/^\d/.test(d||'')&&dk(p.birth)&&dk(d))?at(p.birth,d):'';
if(p.birth)rows.push({y:yr(p.birth),b:1,d:fdp(p,'birth'),ty:'Рождение',pl:p.place||''});
for(const e of p.events||[])rows.push({y:yr(e.date),k:dk(e.date),d:fdp(e,'date'),ty:e.type||'',pl:e.place||'',tx:e.text||'',ag:age(e.date)});
const dead=!!(p.death||p.deathUnk);
if(dead)rows.push({y:yr(p.death),d:p.death?fdp(p,'death'):'',ty:'Смерть',pl:p.deathPlace||'',ag:(p.birth&&p.death)?'в возрасте '+at(p.birth,p.death):''});
const fam=[],fa=(date,ty,ds,pid)=>{const k=dk(date);if(!k)return;fam.push({y:yr(date),k,d:ds,ty,pl:'',ag:age(date),pid});};
for(const r of rels){if(r.kind==='spouse'&&r.start&&(r.a===p.id||r.b===p.id)){const o=people.get(r.a===p.id?r.b:r.a);fa(r.start,'Союз'+(o?': '+fullName(o):''),fmtDate(r.start),o&&o.id);}
if(r.kind==='parent'&&r.a===p.id){const c=people.get(r.b);if(c&&c.birth)fa(c.birth,'Рождение ребёнка: '+fullName(c),fdp(c,'birth'),c.id);}}
fam.sort((a,b)=>a.k.localeCompare(b.k));let lim=rows.length-(dead?1:0);
for(const f of fam){let at2=lim;for(let i=p.birth?1:0;i<lim;i++){const k=rows[i].k;if(k&&k>f.k){at2=i;break;}}rows.splice(at2,0,f);lim++;}
return rows;}
function lifeList(p,w){const rows=lifeRows(p);if(!w||!window.eraList)return rows;const world=window.eraList(p),out=[];let wi=0;
const addW=x=>out.push({w:1,text:x.t+(x.age>0?' · возраст '+x.age:'')});
for(const r of rows){if(!r.b&&r.y!=null)while(wi<world.length&&world[wi].s<=r.y)addW(world[wi++]);out.push(r);}
while(wi<world.length)addW(world[wi++]);return out;}

(function(){
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const fsGet=()=>Math.max(14,Math.min(28,+localStorage.getItem('dosFs')||17));
let dlg=null,curId=0,stack=[];
function plLink(pl){const w=document.createElement('span');const a=mk('a','dospl',pl);a.href='#';a.title='Показать на карте';a.onclick=e=>{e.preventDefault();openPlaceMap(pl);};w.appendChild(a);
const sh=plShow(pl);if(sh!==pl){const n=mk('span','dim',sh.slice(pl.length));w.appendChild(n);}return w;}
function perLink(o,extra){const w=document.createElement('span');const a=mk('a','dosp',fullName(o));a.href='#';a.title='Открыть карточку';a.onclick=e=>{e.preventDefault();openDossier(o.id);};w.appendChild(a);
const yy=(()=>{const b=(o.birth||'').slice(0,4),d=(o.death||'').slice(0,4);return b&&d?' ('+b+'–'+d+')':b?' (р. '+b+')':d?' (ум. '+d+')':'';})();if(yy)w.appendChild(mk('span','dim',yy));if(extra)w.appendChild(mk('span','dim',extra));return w;}
function build(){dlg=mk('dialog','dos');dlg.id='dosdlg';document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});document.addEventListener('keydown',e=>{if(!(e.altKey&&e.key==='ArrowLeft')||!dlg||!dlg.open||!stack.length)return;const o=document.querySelectorAll('dialog[open]');if(o[o.length-1]!==dlg)return;e.preventDefault();goBack();});}
window.openDossier=function(id,back){const p=people.get(id);if(!p)return;if(!dlg)build();
if(!dlg.open)stack=[];else if(!back&&curId&&curId!==id){const m0=dlg.querySelector('main');stack.push({id:curId,top:m0?m0.scrollTop:0});}
curId=id;render(p);if(!dlg.open)dlg.showModal();const m=dlg.querySelector('main');if(m)m.scrollTo({top:back&&back.top?back.top:0,behavior:'instant'});};
function goBack(){while(stack.length){const s=stack.pop();if(people.get(s.id)){openDossier(s.id,s);return;}}}
function render(p){dlg.innerHTML='';dlg.style.setProperty('--dosfs',fsGet()+'px');
const items=window.__viewItems?window.__viewItems(p):[];
const head=mk('div','dh');
if(stack.length){const pv=people.get(stack[stack.length-1].id);const bk=mk('button','bk','← Назад');bk.type='button';bk.title='Вернуться к: '+(pv?fullName(pv):'предыдущему досье')+' (Alt+←)';bk.onclick=goBack;head.appendChild(bk);}if(p.photo){const im=mk('img');im.src=p.photo;im.alt='';im.onclick=()=>openViewer(items,0);head.appendChild(im);}
const tt=mk('div');tt.style.minWidth='0';tt.appendChild(mk('h2',null,fullName(p)));const life=[(p.birth?fdp(p,'birth',true):''),(p.death?fdp(p,'death',true):(p.deathUnk?'?':''))].filter(Boolean).join(' – ');if(life)tt.appendChild(mk('div','sub',life));head.appendChild(tt);
const bt=mk('div','bt');const btn=(t,ti,fn)=>{const b=mk('button',null,t);b.type='button';b.title=ti;b.onclick=fn;bt.appendChild(b);return b;};
btn('A−','Мельче текст',()=>{localStorage.setItem('dosFs',Math.max(14,fsGet()-1));render(people.get(curId));});btn('A+','Крупнее текст',()=>{localStorage.setItem('dosFs',Math.min(28,fsGet()+1));render(people.get(curId));});
btn('Редактировать','Открыть карточку для редактирования',()=>{dlg.close();editPerson(p.id);});
btn('Текст биографии','Собрать связный текст из данных карточки',()=>{showBio(p.id);const b=document.getElementById('biodlg');if(b)b.addEventListener('close',()=>{if(dlg.open&&people.get(curId))render(people.get(curId));});});
btn('✕','Закрыть',()=>dlg.close());head.appendChild(bt);dlg.appendChild(head);
const body=mk('div','db'),nav=mk('nav'),main=mk('main');body.append(nav,main);dlg.appendChild(body);
const navs=[],sec=(id,title)=>{const s=mk('section');s.id='dos-'+id;s.appendChild(mk('h3',null,title));main.appendChild(s);navs.push([id,title,s]);return s;};
// основное
{const s=sec('main','Основное'),g=mk('div','facts');const row=(k,node)=>{if(node==null||node==='')return;g.appendChild(mk('div','k',k));const v=mk('div','v');if(typeof node==='string')v.textContent=node;else v.appendChild(node);g.appendChild(v);};
const wd=(txt,pl,src)=>{const w=document.createElement('span');if(txt)w.appendChild(document.createTextNode(txt));if(pl){if(txt)w.appendChild(document.createTextNode(', '));w.appendChild(plLink(pl));}if(src){w.appendChild(mk('div','dim','Источник: '+src));}return w;};
if(p.birth||p.birthUnk||p.place)row('Родился(ась)',wd(dBirth(p),p.place,p.birthSrc));
if(p.death||p.deathUnk||p.deathPlace)row('Умер(ла)',wd(dDeath(p),p.deathPlace,p.deathSrc));
if(p.burial)row('Захоронение',wd('',p.burial));
const a=ageOf(p);if(a)row(isDead(p)?'Прожито':'Возраст',(a.approx?'≈':'')+a.n+' '+yearsWord(a.n));
if(p.maiden)row('Девичья фамилия',p.maiden);
if((p.alt||[]).length)row('Другие имена',(p.alt||[]).map(x=>altLabel(x.t)+': '+x.n).join('; '));
if(p.gender)row('Пол',p.gender==='М'?'мужской':'женский');
if((p.tags||[]).length){const w=mk('div','chips');p.tags.forEach(t=>w.appendChild(mk('span','chip',t)));row('Метки',w);}
for(const k of Object.keys(p.custom||{}))row(k,p.custom[k]);
if(p.sources)row('Источники',p.sources);
if(!g.children.length)g.appendChild(mk('div','dim','Данных пока нет.'));s.appendChild(g);}
// заметка
{const s=sec('notes','Заметка'),nt=p.notes||'';if(nt.trim()){const b=mk('div','md');b.innerHTML=__mdHtml(nt);s.appendChild(b);const hs=[...b.querySelectorAll('h4')];hs.forEach((h,i)=>h.id='dosh-'+i);s._h=hs;}
else{s.appendChild(mk('div','dim','Заметок нет.'));}}
// жизнь по годам
{const wOn=localStorage.getItem('chronWorld')==='1',L=lifeList(p,wOn);if(L.some(r=>!r.w)){const s=sec('life','Жизнь по годам'),ctl=mk('label','dctl');const cb=mk('input');cb.type='checkbox';cb.checked=wOn;cb.onchange=()=>{localStorage.setItem('chronWorld',cb.checked?'1':'0');if($('#info'))$('#info').dataset.key='';renderInfo();const m=dlg.querySelector('main'),st=m.scrollTop;render(people.get(curId));dlg.querySelector('main').scrollTop=st;};ctl.append(cb,document.createTextNode(' показывать, что было в мире'));s.appendChild(ctl);
const ul=mk('ul','tl');for(const r of L){const li=mk('li');if(r.w){li.className='w';li.textContent=r.text;}else{li.appendChild(mk('span','dt',r.d||'—'));const t=mk('span','tx');
if(r.pid){const o=people.get(r.pid);const i=r.ty.indexOf(': ');if(o&&i>0){t.appendChild(document.createTextNode(r.ty.slice(0,i)+': '));t.appendChild(perLink(o));}else t.appendChild(document.createTextNode(r.ty));}else if(r.ty)t.appendChild(mk('b',null,r.ty));
if(r.pl){t.appendChild(document.createTextNode(' · '));t.appendChild(plLink(r.pl));}if(r.tx)t.appendChild(document.createTextNode(' · '+r.tx));if(r.ag)t.appendChild(mk('span','dim',' · '+r.ag));li.appendChild(t);}ul.appendChild(li);}s.appendChild(ul);}}
// семья
{const nm=ids=>[...new Set(ids)].map(i=>people.get(i)).filter(Boolean);const par=nm(parentsOf(p.id)),sp=nm(spousesOf(p.id)),ch=nm(rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b)),sib=nm(par.flatMap(a=>rels.filter(r=>r.kind==='parent'&&r.a===a.id).map(r=>r.b)).filter(i=>i!==p.id));
if(par.length||sp.length||ch.length||sib.length){const s=sec('family','Семья');const grp=(t,list,fx)=>{if(!list.length)return;const w=mk('div','fg');w.appendChild(mk('div','k',t));const v=mk('div','fv');list.forEach(o=>{const d=mk('div');d.appendChild(perLink(o,fx?fx(o):''));v.appendChild(d);});w.appendChild(v);s.appendChild(w);};
grp('Родители',par);grp('Супруг(а)',sp,o=>spouseSuffix(spouseRel(p.id,o.id)));grp('Дети',ch);grp('Братья и сёстры',sib);}}
// файлы
if(items.length){const s=sec('files','Фото и документы'),g=mk('div','files');items.forEach((it,i)=>{const f=mk('figure');const isImg=(it.mime||'').startsWith('image/');
if(isImg){const im=mk('img');im.src=it.data;im.alt=it.cap||it.name||'';im.loading='lazy';f.appendChild(im);}
else if((it.mime||'').startsWith('audio/')){const au=mk('audio');au.controls=true;au.src=it.data;au.style.width='100%';f.appendChild(au);}
else{const ex=((it.name||'').split('.').pop()||'файл').slice(0,5).toUpperCase();f.appendChild(mk('div','docic',ex));}
f.appendChild(mk('figcaption',null,it.cap||it.name||''));if(!(it.mime||'').startsWith('audio/'))f.onclick=()=>openViewer(items,i);g.appendChild(f);});s.appendChild(g);}
// навигация
for(const[id,title,s]of navs){const a=mk('a',null,title);a.onclick=()=>s.scrollIntoView({behavior:'smooth',block:'start'});nav.appendChild(a);
if(id==='notes'&&s._h&&s._h.length>=3){const o=mk('div','outl');s._h.forEach(h=>{const x=mk('a',null,h.textContent);x.onclick=()=>h.scrollIntoView({behavior:'smooth',block:'start'});o.appendChild(x);});nav.appendChild(o);}}
}
window.__dosRender=()=>{if(dlg&&dlg.open&&people.get(curId))render(people.get(curId));};

/* ---- карта места поверх карточки ---- */
const tiles=new Map();
window.openPlaceMap=async function(pl){const old=document.getElementById('plmapdlg');if(old)old.remove();
const d=mk('dialog','plmap');d.id='plmapdlg';const h=mk('div','pmh');const ti=mk('b',null,pl),st=mk('span','pmst',''),x=mk('button','pmx','✕');x.type='button';x.onclick=()=>d.close();h.append(ti,st,x);
const cv=mk('canvas');cv.width=900;cv.height=520;const f=mk('div','pmf');const bz=(t,fn)=>{const b=mk('button',null,t);b.type='button';b.onclick=fn;f.appendChild(b);return b;};
const lnk=mk('a',null,'Открыть на OpenStreetMap');lnk.target='_blank';lnk.rel='noopener';const ed=mk('button',null,'Указать, как искать…');ed.type='button';
d.append(h,cv,f);document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target===d)d.close();});d.showModal();
const g=cv.getContext('2d');let z=11,cx=0,cy=0,ll=null,drag=null;
const prj=(lat,lon,zz)=>{const n=256*Math.pow(2,zz),s=Math.sin(lat*Math.PI/180);return[(lon+180)/360*n,(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n];};
const draw=()=>{g.fillStyle='#cfe3ee';g.fillRect(0,0,cv.width,cv.height);if(!ll){g.fillStyle='#456';g.font='16px Segoe UI,Arial';g.textAlign='center';g.fillText(st.textContent||'',cv.width/2,cv.height/2);return;}
const n=Math.pow(2,z),x0=cx-cv.width/2,y0=cy-cv.height/2;
for(let tx=Math.floor(x0/256);tx<=Math.floor((x0+cv.width)/256);tx++)for(let ty=Math.floor(y0/256);ty<=Math.floor((y0+cv.height)/256);ty++){if(ty<0||ty>=n)continue;const key=z+'/'+(((tx%n)+n)%n)+'/'+ty;let im=tiles.get(key);if(!im){im=new Image();im.crossOrigin='anonymous';im.onload=()=>{if(d.open)draw();};im.src='https://tile.openstreetmap.org/'+key+'.png';tiles.set(key,im);}if(im.complete&&im.naturalWidth)g.drawImage(im,tx*256-x0,ty*256-y0);}
const q=prj(ll[0],ll[1],z),px=q[0]-x0,py=q[1]-y0;g.fillStyle='rgba(200,40,40,.9)';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(px,py,10,0,7);g.fill();g.stroke();
g.fillStyle='#000a';g.font='11px Segoe UI,Arial';g.textAlign='right';g.fillText('© OpenStreetMap contributors',cv.width-6,cv.height-6);};
const setZ=nz=>{nz=Math.max(2,Math.min(17,nz));if(nz===z)return;const k=Math.pow(2,nz-z);cx*=k;cy*=k;z=nz;draw();};
bz('＋',()=>setZ(z+1));bz('－',()=>setZ(z-1));f.append(lnk,ed);
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(!drag||!ll)return;const k=cv.width/cv.clientWidth;cx-=(e.clientX-drag.x)*k;cy-=(e.clientY-drag.y)*k;drag.x=e.clientX;drag.y=e.clientY;draw();});
cv.addEventListener('pointerup',()=>{drag=null;});cv.addEventListener('wheel',e=>{e.preventDefault();if(ll)setZ(z+(e.deltaY<0?1:-1));},{passive:false});
const rec=plFind(pl);if(rec&&rec.now&&plNorm(rec.now)!==plNorm(pl))ti.textContent=pl+' (ныне '+rec.now+')';
ed.onclick=async()=>{const r0=plFind(pl),nm=r0?r0.n:pl;const v=await plEditDlg(nm,r0);if(v){plPut(nm,r0,v);d.close();openPlaceMap(pl);}};
lnk.href='https://www.openstreetmap.org/search?query='+encodeURIComponent((rec&&(rec.mapq||rec.now))||pl);
st.textContent='Ищу на карте…';draw();
if(rec&&rec.ll)ll=rec.ll;else{const q=(rec&&(rec.mapq||rec.now))||pl,c=window.__geoGet?window.__geoGet():{};if(q in c)ll=c[q];else{try{ll=await window.__geocode(q);}catch(e){st.textContent='Нет связи с сервисом карт (нужен интернет)';draw();return;}}}
if(!d.open)return;if(!ll){st.textContent='Место не найдено на современной карте. Нажмите «Указать, как искать…»: можно задать другое название или координаты.';draw();return;}
st.textContent=rec&&rec.ll?'По заданным координатам':'';const c0=prj(ll[0],ll[1],z);cx=c0[0];cy=c0[1];lnk.href='https://www.openstreetmap.org/?mlat='+ll[0]+'&mlon='+ll[1]+'#map='+z+'/'+ll[0]+'/'+ll[1];draw();};
})();
