/* ===== v7.1: досье (общий код для программы и версии для чтения) ===== */
const __DOS_CSS="#imgView{width:100vw;height:100vh;max-width:100vw;max-height:100vh;margin:0;padding:0;border:0;border-radius:0;background:#0b0d0f;color:#eee;overflow:hidden}\n#imgView::backdrop{background:#000}\n#imgView[open]{display:flex;flex-direction:column}\n#imgView .ivbar{flex:none;display:flex;align-items:center;gap:6px;padding:8px 12px;background:#14181b;border-bottom:1px solid #2a3035}\n#imgView .ivbar button{min-width:40px;min-height:38px;padding:4px 10px;border:1px solid #555;border-radius:6px;background:#262c31;color:#eee;cursor:pointer}\n#imgView .ivbar button:disabled{opacity:.35;cursor:default}\n#imgView .ivcnt{opacity:.7;font-size:13px;white-space:nowrap}\n#imgView .ivcap{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}\n#imgView .ivsp{flex:1}#imgView .ivzl{font-size:13px;opacity:.8;min-width:44px;text-align:right}\n#imgView .ivstage{flex:1;min-height:0;position:relative;overflow:hidden;touch-action:none;user-select:none}\n#imgView .ivstage.can{cursor:grab}#imgView .ivstage.drag{cursor:grabbing}\n#imgView .ivimg{position:absolute;left:50%;top:50%;max-width:none;max-height:none;transform-origin:50% 50%;will-change:transform}\n#imgView .ivfr{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}\n#imgView .ivtxt{position:absolute;inset:0;margin:0;padding:18px 24px;overflow:auto;white-space:pre-wrap;font:15px/1.5 monospace;background:#111;color:#e6e6e6}\n#imgView .ivcard{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:20px}\n#imgView .ivext{width:96px;height:96px;border-radius:14px;background:#2f3e46;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700}\n#imgView .ivnm{font-size:18px;overflow-wrap:anywhere}#imgView .ivsub{opacity:.7;font-size:14px}\n#imgView .ivrow{display:flex;gap:8px;margin-top:6px}#imgView .ivrow button{padding:9px 16px;border:1px solid #52796f;border-radius:7px;background:#52796f;color:#fff;cursor:pointer;min-height:40px}\n#imgView .ivnav{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:72px;border:0;border-radius:8px;background:#0008;color:#fff;font-size:34px;cursor:pointer;z-index:2}\n#imgView .ivnav.prev{left:10px}#imgView .ivnav.next{right:10px}#imgView .ivnav:hover{background:#000b}\n#imgView [hidden]{display:none!important}\n/* v7.0: широкая карточка */\ndialog.dos{padding:0;width:min(1180px,97vw);height:min(94vh,1000px);max-height:94vh;overflow:hidden;border-radius:14px}\ndialog.dos[open]{display:flex;flex-direction:column}\n.dos .dh{display:flex;gap:14px;align-items:center;padding:14px 22px;border-bottom:1px solid #8883;flex:none;flex-wrap:wrap}\n.dos .dh img{width:64px;height:64px;border-radius:50%;object-fit:cover;cursor:zoom-in;flex:none}\n.dos .dh h2{margin:0;font-size:26px;line-height:1.2;overflow-wrap:anywhere}\n.dos .dh .sub{opacity:.7;font-size:15px;margin-top:2px}\n.dos .dh .bt{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}\n.dos button{border:1px solid #8886;background:none;color:inherit;border-radius:7px;padding:6px 12px;cursor:pointer;font:inherit;font-size:14px}\n.dos button:hover{background:#8882}\n.dos .db{display:grid;grid-template-columns:230px minmax(0,1fr);flex:1;min-height:0}\n.dos nav{overflow:auto;padding:16px 12px;border-right:1px solid #8883;font-size:14px}\n.dos nav a{display:block;padding:6px 10px;border-radius:6px;cursor:pointer}\n.dos nav a:hover{background:#8882}\n.dos nav .outl{margin:0 0 6px 10px;border-left:2px solid #8883}\n.dos nav .outl a{font-size:13px;opacity:.85;padding:4px 8px}\n.dos main{overflow:auto;padding:24px 34px 48px;scroll-behavior:smooth}\n.dos section{max-width:860px;margin:0 auto 36px}\n.dos section h3{font-size:19px;margin:0 0 14px;padding-bottom:6px;border-bottom:2px solid #52796f66;color:#3d6358}\nbody.dark .dos section h3{color:#8fc2b4}\n.dos .facts{display:grid;grid-template-columns:170px minmax(0,1fr);gap:8px 16px;font-size:16px;line-height:1.5}\n.dos .k{opacity:.62}.dos .dim{opacity:.62}\n.dos .chip{display:inline-block;padding:1px 10px;margin:0 6px 4px 0;border-radius:12px;background:#52796f22;font-size:14px}\n.dos .md{font-size:var(--dosfs,17px);line-height:1.72}\n.dos .md h4{font-size:1.2em;margin:1.5em 0 .4em}\n.dos .md p{margin:.7em 0}\n.dos .dctl{display:block;font-size:13px;opacity:.8;margin:-4px 0 10px}\n.dos .tl{list-style:none;margin:0;padding:0 0 0 4px;border-left:2px solid #52796f77;margin-left:6px}\n.dos .tl li{position:relative;padding:4px 0 10px 20px;font-size:16px;line-height:1.5}\n.dos .tl li::before{content:'';position:absolute;left:-7px;top:12px;width:10px;height:10px;border-radius:50%;background:#52796f}\n.dos .tl li.w{opacity:.6;font-style:italic;font-size:14px;padding-bottom:6px}\n.dos .tl li.w::before{background:#999;width:6px;height:6px;left:-5px;top:14px}\n.dos .tl .dt{font-weight:700;display:inline-block;min-width:8.5em;margin-right:6px}\n.dos a.dospl,.dos a.dosp{color:#2a6f97;border-bottom:1px dotted;text-decoration:none;cursor:pointer}\nbody.dark .dos a.dospl,body.dark .dos a.dosp{color:#7ec0e8}\n.dos .fg{display:grid;grid-template-columns:170px minmax(0,1fr);gap:4px 16px;margin:0 0 12px;font-size:16px;line-height:1.55}\n.dos .files{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}\n.dos .files figure{margin:0;cursor:pointer;font-size:13px}\n.dos .files img{width:100%;height:120px;object-fit:cover;border-radius:8px;display:block}\n.dos .files .docic{height:120px;border-radius:8px;background:#8883;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:20px}\n.dos .files figcaption{margin-top:4px;overflow-wrap:anywhere;opacity:.8}\n@media(max-width:760px){.dos .db{grid-template-columns:1fr}.dos nav{display:none}.dos main{padding:16px}.dos .facts,.dos .fg{grid-template-columns:1fr;gap:2px}.dos .tl .dt{display:block}}\ndialog.plmap{padding:0;width:min(940px,97vw);border-radius:12px;overflow:hidden}\n.plmap .pmh{display:flex;gap:10px;align-items:center;padding:10px 14px}\n.plmap .pmst{flex:1;font-size:13px;opacity:.75}\n.plmap canvas{width:100%;display:block;touch-action:none;background:#cfe3ee;cursor:grab}\n.plmap .pmf{display:flex;gap:8px;align-items:center;padding:10px 14px;flex-wrap:wrap}\n.plmap button{border:1px solid #8886;background:none;color:inherit;border-radius:7px;padding:5px 12px;cursor:pointer;font:inherit}\n.dos .bt button.bk{margin-right:10px;padding:6px 10px}.dos .bt button.fs{padding:6px 9px;min-width:36px}.dos .bt .fsg{display:inline-flex}.dos .bt .fsg button.fs:first-child{border-radius:7px 0 0 7px}.dos .bt .fsg button.fs:last-child{border-radius:0 7px 7px 0;border-left:0}\n\ndialog.dos,dialog.plmap{border:0;box-shadow:0 8px 30px #0006;background:#fff;color:#111}\ndialog.dos::backdrop,dialog.plmap::backdrop{background:#0006}\n.dos .md ul{margin:.3em 0 .8em;padding-left:1.4em}.dos .md li{margin:.2em 0;cursor:default}\n.dos .md blockquote{margin:.6em 0;padding:.1em 1em;border-left:3px solid #52796f;opacity:.92}\n.dos .md a{color:#2a6f97}.dos .md hr{border:0;border-top:1px solid #8884}\n.dos [hidden]{display:none!important}\n";
{const st=document.createElement('style');st.id='dosCss';st.textContent=__DOS_CSS;document.head.appendChild(st);}

/* --- чистые функции: работают и в программе, и внутри версии для чтения --- */
function __dosRender(host,M,C){
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;};
const fsGet=()=>Math.max(14,Math.min(28,+ls('dosFs')||17));
const again=()=>{const m=host.querySelector('main'),t=m?m.scrollTop:0;__dosRender(host,M,C);const m2=host.querySelector('main');if(m2)m2.scrollTo({top:t,behavior:'instant'});};
host.innerHTML='';host.style.setProperty('--dosfs',fsGet()+'px');
const ph=C.photo?C.photo(M.id):'',files=M.files||[],items=(ph?[{name:'Главное фото',mime:'image/jpeg',data:ph,cap:M.name}]:[]).concat(files);
const sg=(parent,segs)=>{for(const x of segs||[]){if(typeof x==='string'){parent.appendChild(document.createTextNode(x));continue;}
if(x[0]==='pl'){const a=mk('a','dospl',x[1]);a.href='#';a.title='Показать на карте';a.onclick=e=>{e.preventDefault();C.openPlace(x[1]);};parent.appendChild(a);if(x[2])parent.appendChild(mk('span','dim',x[2]));}
else if(x[0]==='p'){const a=mk('a','dosp',x[2]);a.href='#';a.title='Открыть досье';a.onclick=e=>{e.preventDefault();C.openPerson(x[1]);};parent.appendChild(a);if(x[3])parent.appendChild(mk('span','dim',x[3]));}
else if(x[0]==='b')parent.appendChild(mk('b',null,x[1]));else if(x[0]==='d')parent.appendChild(mk('span','dim',x[1]));else if(x[0]==='n'){parent.appendChild(mk('div','dim',x[1]));}}};
const head=mk('div','dh');
if(ph){const im=mk('img');im.src=ph;im.alt='';im.onclick=()=>C.openViewer(items,0);head.appendChild(im);}
const tt=mk('div');tt.style.minWidth='0';tt.appendChild(mk('h2',null,M.name));if(M.sub)tt.appendChild(mk('div','sub',M.sub));head.appendChild(tt);
const bt=mk('div','bt');const btn=(t,ti,fn,c)=>{const b=mk('button',c||null,t);b.type='button';b.title=ti;b.onclick=fn;bt.appendChild(b);return b;};
if(C.back)btn('← Назад','Вернуться к: '+(C.backName||'предыдущему досье')+' (Alt+←)',C.back,'bk');
const fg=mk('span','fsg');bt.appendChild(fg);const fb=(t,ti,fn)=>{const b=mk('button','fs',t);b.type='button';b.title=ti;b.onclick=fn;fg.appendChild(b);};fb('A−','Мельче текст',()=>{ls('dosFs',String(Math.max(14,fsGet()-1)));again();});fb('A+','Крупнее текст',()=>{ls('dosFs',String(Math.min(28,fsGet()+1)));again();});
if(C.edit)btn('Редактировать','Открыть карточку для редактирования',C.edit);if(C.bio)btn('Текст биографии','Собрать связный текст из данных карточки',C.bio);
btn('✕','Закрыть (Esc)',C.close);head.appendChild(bt);host.appendChild(head);
const body=mk('div','db'),nav=mk('nav'),main=mk('main');body.append(nav,main);host.appendChild(body);
const navs=[],sec=(id,title)=>{const s=mk('section');s.id='dos-'+id;s.appendChild(mk('h3',null,title));main.appendChild(s);navs.push([id,title,s]);return s;};
{const s=sec('main','Основное'),g=mk('div','facts');for(const f of M.facts||[]){g.appendChild(mk('div','k',f.k));const v=mk('div','v');if(f.chips){const w=mk('div','chips');f.chips.forEach(t=>w.appendChild(mk('span','chip',t)));v.appendChild(w);}else sg(v,f.v);g.appendChild(v);}
if(!g.children.length)g.appendChild(mk('div','dim','Данных пока нет.'));s.appendChild(g);}
{const s=sec('notes','Заметка');if((M.notes||'').trim()){const b=mk('div','md');b.innerHTML=C.md(M.notes);s.appendChild(b);const hs=[...b.querySelectorAll('h4')];hs.forEach((h,i)=>h.id='dosh-'+i);s._h=hs;}else s.appendChild(mk('div','dim','Заметок нет.'));}
{const wOn=ls('chronWorld')==='1',L=(wOn&&M.life1)?M.life1:(M.life0||[]);if(L.some(r=>!r.w)){const s=sec('life','Жизнь по годам'),ctl=mk('label','dctl'),cb=mk('input');cb.type='checkbox';cb.checked=wOn;cb.onchange=()=>{ls('chronWorld',cb.checked?'1':'0');if(C.worldChanged)C.worldChanged();again();};ctl.append(cb,document.createTextNode(' показывать, что было в мире'));s.appendChild(ctl);
const ul=mk('ul','tl');for(const r of L){const li=mk('li');if(r.w){li.className='w';li.textContent=r.t;}else{li.appendChild(mk('span','dt',r.d||'—'));const t=mk('span','tx');sg(t,r.s);li.appendChild(t);}ul.appendChild(li);}s.appendChild(ul);}}
if((M.fam||[]).length){const s=sec('family','Семья');for(const g of M.fam){const w=mk('div','fg');w.appendChild(mk('div','k',g.k));const v=mk('div','fv');for(const it of g.items){const d=mk('div');sg(d,[['p',it.id,it.name,it.dim||'']]);v.appendChild(d);}w.appendChild(v);s.appendChild(w);}}
if(items.length){const s=sec('files','Фото и документы'),g=mk('div','files');items.forEach((it,i)=>{const f=mk('figure');if((it.mime||'').startsWith('image/')){const im=mk('img');im.src=it.data;im.alt=it.cap||it.name||'';im.loading='lazy';f.appendChild(im);}
else if((it.mime||'').startsWith('audio/')){const au=mk('audio');au.controls=true;au.src=it.data;au.style.width='100%';f.appendChild(au);}
else f.appendChild(mk('div','docic',((it.name||'').split('.').pop()||'файл').slice(0,5).toUpperCase()));
f.appendChild(mk('figcaption',null,it.cap||it.name||''));if(!(it.mime||'').startsWith('audio/'))f.onclick=()=>C.openViewer(items,i);g.appendChild(f);});s.appendChild(g);}
for(const[id,title,s]of navs){const a=mk('a',null,title);a.onclick=()=>s.scrollIntoView({behavior:'smooth',block:'start'});nav.appendChild(a);
if(id==='notes'&&s._h&&s._h.length>=3){const o=mk('div','outl');s._h.forEach(h=>{const x=mk('a',null,h.textContent);x.onclick=()=>h.scrollIntoView({behavior:'smooth',block:'start'});o.appendChild(x);});nav.appendChild(o);}}
}

function __dosMap(pl,C){const old=document.getElementById('plmapdlg');if(old)old.remove();
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const d=mk('dialog','plmap');d.id='plmapdlg';const h=mk('div','pmh'),ti=mk('b',null,pl),st=mk('span','pmst','Ищу на карте…'),x=mk('button','pmx','✕');x.type='button';x.onclick=()=>d.close();h.append(ti,st,x);
const cv=mk('canvas');cv.width=900;cv.height=520;const f=mk('div','pmf');const bz=(t,fn)=>{const b=mk('button',null,t);b.type='button';b.onclick=fn;f.appendChild(b);return b;};
const lnk=mk('a',null,'Открыть на OpenStreetMap');lnk.target='_blank';lnk.rel='noopener';lnk.href='https://www.openstreetmap.org/search?query='+encodeURIComponent(pl);const ed=mk('button',null,'Указать, как искать…');ed.type='button';ed.hidden=true;
d.append(h,cv,f);document.body.appendChild(d);d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target===d)d.close();});d.showModal();
const g=cv.getContext('2d'),tiles=window.__dosTiles||(window.__dosTiles=new Map());let z=11,cx=0,cy=0,ll=null,drag=null,shown=0;
const prj=(lat,lon,zz)=>{const n=256*Math.pow(2,zz),s=Math.sin(lat*Math.PI/180);return[(lon+180)/360*n,(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n];};
const draw=()=>{g.fillStyle='#cfe3ee';g.fillRect(0,0,cv.width,cv.height);if(!ll){g.fillStyle='#456';g.font='16px Segoe UI,Arial';g.textAlign='center';g.fillText(st.textContent.length<70?st.textContent:'',cv.width/2,cv.height/2);return;}
const n=Math.pow(2,z),x0=cx-cv.width/2,y0=cy-cv.height/2;
for(let tx=Math.floor(x0/256);tx<=Math.floor((x0+cv.width)/256);tx++)for(let ty=Math.floor(y0/256);ty<=Math.floor((y0+cv.height)/256);ty++){if(ty<0||ty>=n)continue;const key=z+'/'+(((tx%n)+n)%n)+'/'+ty;let im=tiles.get(key);if(!im){im=new Image();im.crossOrigin='anonymous';im.onload=()=>{shown++;if(d.open)draw();};im.src='https://tile.openstreetmap.org/'+key+'.png';tiles.set(key,im);}if(im.complete&&im.naturalWidth)g.drawImage(im,tx*256-x0,ty*256-y0);}
const q=prj(ll[0],ll[1],z),px=q[0]-x0,py=q[1]-y0;g.fillStyle='rgba(200,40,40,.9)';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(px,py,10,0,7);g.fill();g.stroke();
g.fillStyle='#000a';g.font='11px Segoe UI,Arial';g.textAlign='right';g.fillText('© OpenStreetMap contributors',cv.width-6,cv.height-6);};
const setZ=nz=>{nz=Math.max(2,Math.min(17,nz));if(nz===z)return;const k=Math.pow(2,nz-z);cx*=k;cy*=k;z=nz;draw();};
bz('＋',()=>setZ(z+1));bz('－',()=>setZ(z-1));f.append(lnk,ed);
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(!drag||!ll)return;const k=cv.width/cv.clientWidth;cx-=(e.clientX-drag.x)*k;cy-=(e.clientY-drag.y)*k;drag.x=e.clientX;drag.y=e.clientY;draw();});
cv.addEventListener('pointerup',()=>{drag=null;});cv.addEventListener('wheel',e=>{e.preventDefault();if(ll)setZ(z+(e.deltaY<0?1:-1));},{passive:false});
draw();
Promise.resolve(C.place(pl)).then(r=>{if(!d.open)return;r=r||{};ti.textContent=pl+(r.now?' (ныне '+r.now+')':'');lnk.href='https://www.openstreetmap.org/search?query='+encodeURIComponent(r.q||pl);
if(r.edit){ed.hidden=false;ed.onclick=async()=>{if(await r.edit()){d.close();__dosMap(pl,C);}};}
if(r.err){st.textContent=r.err;draw();return;}
ll=r.ll;if(!ll){st.textContent='Место не найдено на современной карте'+(r.edit?'. Нажмите «Указать, как искать…»: можно задать другое название или координаты.':'.');draw();return;}
if(!/^https?:$/.test(location.protocol)){cv.style.display='none';[...f.querySelectorAll('button')].forEach(b=>{if(b!==ed)b.style.display='none';});const fr=mk('iframe');fr.style.cssText='width:100%;height:520px;border:0;display:block;background:#cfe3ee';fr.title=pl;fr.referrerPolicy='strict-origin-when-cross-origin';
fr.src='https://www.openstreetmap.org/export/embed.html?bbox='+(ll[1]-0.07)+'%2C'+(ll[0]-0.045)+'%2C'+(ll[1]+0.07)+'%2C'+(ll[0]+0.045)+'&layer=mapnik&marker='+ll[0]+'%2C'+ll[1];d.insertBefore(fr,f);st.textContent=(r.byLL?'По заданным координатам. ':'')+'Карта OpenStreetMap (нужен интернет)';lnk.href='https://www.openstreetmap.org/?mlat='+ll[0]+'&mlon='+ll[1]+'#map=12/'+ll[0]+'/'+ll[1];return;}
st.textContent=r.byLL?'По заданным координатам':'';const c0=prj(ll[0],ll[1],z);cx=c0[0];cy=c0[1];lnk.href='https://www.openstreetmap.org/?mlat='+ll[0]+'&mlon='+ll[1]+'#map='+z+'/'+ll[0]+'/'+ll[1];draw();
setTimeout(()=>{if(d.open&&!shown){st.textContent='Плитки карты не загрузились: нужен интернет';}},3500);});
}

/* --- только в программе --- */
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

function __dosModel(p,files){
const nowS=pl=>{const s=plShow(pl);return s!==pl?s.slice(pl.length):'';},PL=pl=>['pl',pl,nowS(pl)];
const yy=o=>{const b=(o.birth||'').slice(0,4),d=(o.death||'').slice(0,4);return b&&d?' ('+b+'–'+d+')':b?' (р. '+b+')':d?' (ум. '+d+')':'';};
const PP=(o,x)=>['p',o.id,fullName(o),yy(o)+(x||'')];
const facts=[],row=(k,v)=>{if(v&&v.length)facts.push({k,v});};
const wd=(txt,pl,src)=>{const s=[];if(txt)s.push(txt);if(pl){if(txt)s.push(', ');s.push(PL(pl));}if(src)s.push(['n','Источник: '+src]);return s;};
if(p.birth||p.birthUnk||p.place)row('Родился(ась)',wd(dBirth(p),p.place,p.birthSrc));
if(p.death||p.deathUnk||p.deathPlace)row('Умер(ла)',wd(dDeath(p),p.deathPlace,p.deathSrc));
if(p.burial)row('Захоронение',wd('',p.burial));
const a=ageOf(p);if(a)row(isDead(p)?'Прожито':'Возраст',[(a.approx?'≈':'')+a.n+' '+yearsWord(a.n)]);
if(p.maiden)row('Девичья фамилия',[p.maiden]);
if((p.alt||[]).length)row('Другие имена',[(p.alt||[]).map(x=>altLabel(x.t)+': '+x.n).join('; ')]);
if(p.gender)row('Пол',[p.gender==='М'?'мужской':'женский']);
if((p.tags||[]).length)facts.push({k:'Метки',chips:p.tags.slice()});
for(const k of Object.keys(p.custom||{}))row(k,[String(p.custom[k])]);
if(p.sources)row('Источники',[p.sources]);
const rw=r=>{if(r.w)return{w:1,t:r.text};const s=[];if(r.pid){const o=people.get(r.pid),i=r.ty.indexOf(': ');if(o&&i>0)s.push(r.ty.slice(0,i)+': ',PP(o));else s.push(['b',r.ty]);}else if(r.ty)s.push(['b',r.ty]);
if(r.pl)s.push(' · ',PL(r.pl));if(r.tx)s.push(' · '+r.tx);if(r.ag)s.push(['d',' · '+r.ag]);return{d:r.d||'—',s};};
const nm=ids=>[...new Set(ids)].map(i=>people.get(i)).filter(Boolean);
const par=nm(parentsOf(p.id)),sp=nm(spousesOf(p.id)),ch=nm(rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b)),sib=nm(par.flatMap(x=>rels.filter(r=>r.kind==='parent'&&r.a===x.id).map(r=>r.b)).filter(i=>i!==p.id));
const it=(o,x)=>({id:o.id,name:fullName(o),dim:yy(o)+(x||'')}),fam=[];
if(par.length)fam.push({k:'Родители',items:par.map(o=>it(o))});if(sp.length)fam.push({k:'Супруг(а)',items:sp.map(o=>it(o,spouseSuffix(spouseRel(p.id,o.id))))});
if(ch.length)fam.push({k:'Дети',items:ch.map(o=>it(o))});if(sib.length)fam.push({k:'Братья и сёстры',items:sib.map(o=>it(o))});
const life=[(p.birth?fdp(p,'birth',true):''),(p.death?fdp(p,'death',true):(p.deathUnk?'?':''))].filter(Boolean).join(' – ');
return{id:p.id,name:fullName(p),sub:life,facts,notes:p.notes||'',life0:lifeList(p,false).map(rw),life1:lifeList(p,true).map(rw),fam,files:files===undefined?(p.gallery||[]):files};}

(function(){
let dlg=null,curId=0,stack=[];
const appPlaceCtx={place:async pl=>{const rec=plFind(pl),now=rec&&rec.now&&plNorm(rec.now)!==plNorm(pl)?rec.now:'',q=(rec&&(rec.mapq||rec.now))||pl;let ll=rec&&rec.ll||null;
const edit=async()=>{const r0=plFind(pl),nm=r0?r0.n:pl,v=await plEditDlg(nm,r0);if(v){plPut(nm,r0,v);return true;}return false;};
if(!ll){const c=window.__geoGet?window.__geoGet():{};if(q in c)ll=c[q];else{try{ll=await window.__geocode(q);}catch(e){return{ll:null,q,now,err:'Нет связи с сервисом карт (нужен интернет)',edit};}}}
return{ll,q,now,byLL:!!(rec&&rec.ll),edit};}};
const ctx=()=>({md:__mdHtml,photo:id=>{const q=people.get(id);return q&&q.photo||'';},openViewer:(l,i)=>openViewer(l,i),
openPlace:pl=>__dosMap(pl,appPlaceCtx),openPerson:id=>openDossier(id),close:()=>dlg.close(),worldChanged:()=>{const i=$('#info');if(i){i.dataset.key='';renderInfo();}},
back:stack.length?goBack:null,backName:stack.length&&people.get(stack[stack.length-1].id)?fullName(people.get(stack[stack.length-1].id)):'',
edit:()=>{dlg.close();editPerson(curId);},
bio:()=>{showBio(curId);const b=document.getElementById('biodlg');if(b)b.addEventListener('close',()=>{if(dlg.open&&people.get(curId))paint();});}});
function paint(){const p=people.get(curId);if(p)__dosRender(dlg,__dosModel(p),ctx());}
function build(){dlg=document.createElement('dialog');dlg.className='dos';dlg.id='dosdlg';document.body.appendChild(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
document.addEventListener('keydown',e=>{if(!(e.altKey&&e.key==='ArrowLeft')||!dlg||!dlg.open||!stack.length)return;const o=document.querySelectorAll('dialog[open]');if(o[o.length-1]!==dlg)return;e.preventDefault();goBack();});}
window.openDossier=function(id,back){const p=people.get(id);if(!p)return;if(!dlg)build();
if(!dlg.open)stack=[];else if(!back&&curId&&curId!==id){const m0=dlg.querySelector('main');stack.push({id:curId,top:m0?m0.scrollTop:0});}
curId=id;paint();if(!dlg.open)dlg.showModal();const m=dlg.querySelector('main');if(m)m.scrollTo({top:back&&back.top?back.top:0,behavior:'instant'});};
function goBack(){while(stack.length){const s=stack.pop();if(people.get(s.id)){openDossier(s.id,s);return;}}}
window.openPlaceMap=pl=>__dosMap(pl,appPlaceCtx);
})();
