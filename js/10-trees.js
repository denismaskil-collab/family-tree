/* ===== Несколько древ ===== */
const trList=()=>{let l=null;try{l=JSON.parse(localStorage.getItem('trees')||'null');}catch(e){}if(!Array.isArray(l)||!l.length)l=[{db:'familytree',name:'Основное древо'}];return l;};
const curDb=()=>localStorage.getItem('curDb')||'familytree';
function renderTrees(){const box=$('#trList');box.innerHTML='';const l=trList();l.forEach((t,i)=>{const d=document.createElement('div');d.className='dup';const cur=t.db===curDb();
const b=document.createElement('b');b.textContent=t.name+(cur?'  — открыто сейчас':'');d.appendChild(b);d.appendChild(document.createElement('br'));
const btn=(txt,fn)=>{const x=document.createElement('button');x.type='button';x.textContent=txt;x.onclick=fn;d.appendChild(x);};
if(!cur)btn('Открыть',()=>{localStorage.setItem('trees',JSON.stringify(l));localStorage.setItem('curDb',t.db);location.reload();});
btn('Переименовать',async()=>{const v=await askInput('Новое название:',t.name,{ok:'Переименовать'});if(v&&v.trim()){t.name=v.trim();localStorage.setItem('trees',JSON.stringify(l));renderTrees();}});
if(!cur&&l.length>1)btn('Удалить',async()=>{if(await askBox('Удалить древо «'+t.name+'» вместе со всеми данными? Это нельзя отменить.',{ok:'Удалить',danger:true})){try{indexedDB.deleteDatabase(t.db);}catch(e){}l.splice(i,1);localStorage.setItem('trees',JSON.stringify(l));renderTrees();}});
box.appendChild(d);});}
$('#bTrees').onclick=()=>{renderTrees();$('#trdlg').showModal();};
$('#trNew').onclick=async()=>{const v=await askInput('Название нового древа (например, «Семья жены»):','',{ok:'Создать'});if(!v||!v.trim())return;const l=trList();const t={db:'familytree_'+Date.now(),name:v.trim()};l.push(t);localStorage.setItem('trees',JSON.stringify(l));localStorage.setItem('curDb',t.db);await askInfo('Откроется новое пустое древо.\nДля записи копий выберите для него отдельную папку (кнопка «Записать» с Shift).');location.reload();};
var treeName=(()=>{const l=trList(),c=l.find(t=>t.db===curDb());return l.length>1&&c?c.name:'';})();
if(treeName)document.title='Генеалогическое древо — '+treeName;

/* ===== Семейная книга (PDF) ===== */
const BK={W:1240,H:1754,M:110};
const wrapG=(g,t,w)=>{const out=[];for(const para of String(t).split(/\n/)){let line='';for(const word of para.split(/\s+/).filter(Boolean)){let tt=line?line+' '+word:word;if(g.measureText(tt).width>w&&line){out.push(line);line=word;}else line=tt;}out.push(line);}return out;};
const jpgBytes=c=>new Promise(r=>c.toBlob(async b=>r(new Uint8Array(await b.arrayBuffer())),'image/jpeg',.9));
const loadImg=src=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src;});
function pdfFromJpegs(pgs){const enc=new TextEncoder(),parts=[],offs=[];let len=0;const push=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length;};const n=pgs.length;
push('%PDF-1.4\n');offs[1]=len;push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
offs[2]=len;push('2 0 obj\n<< /Type /Pages /Kids ['+pgs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] /Count '+n+' >>\nendobj\n');
pgs.forEach((p,i)=>{const po=3+i*3,co=po+1,io=po+2,cs='q 595 0 0 842 0 0 cm /Im0 Do Q';
offs[po]=len;push(`${po} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${io} 0 R >> >> /Contents ${co} 0 R >>\nendobj\n`);
offs[co]=len;push(`${co} 0 obj\n<< /Length ${cs.length} >>\nstream\n${cs}\nendstream\nendobj\n`);
offs[io]=len;push(`${io} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`);push(p.jpg);push('\nendstream\nendobj\n');});
const tot=3+n*3,xr=len;let x='xref\n0 '+tot+'\n0000000000 65535 f \n';for(let i=1;i<tot;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
push(x+`trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);return new Blob(parts,{type:'application/pdf'});}
async function makeBook(progress){const{W,H,M}=BK,list=[...people.values()].sort((a,b)=>fullName(a).localeCompare(fullName(b),'ru')),n=list.length,rowsPerPage=90,cPages=Math.ceil(n/rowsPerPage),firstPerson=2+cPages;
const pagesP=[],start=new Map();let c,g,y,pageNo,cur=null;
const FOOT=()=>{g.fillStyle='#777';g.font='22px Segoe UI,Arial';g.textAlign='center';g.textBaseline='top';g.fillText(String(pageNo),W/2,H-70);g.textAlign='left';};
const newPage=()=>{c=document.createElement('canvas');c.width=W;c.height=H;g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#111';g.textBaseline='top';g.textAlign='left';y=M;pageNo=firstPerson+pagesP.length;};
const endPage=async()=>{FOOT();pagesP.push({jpg:await jpgBytes(c),w:W,h:H});};
const room=async h=>{if(y+h>H-M-40){await endPage();newPage();if(cur){g.font='italic 26px Segoe UI,Arial';g.fillStyle='#666';g.fillText(fullName(cur)+' (продолжение)',M,y);y+=50;g.fillStyle='#111';}}};
const para=async(t,font,x,w,lh,color)=>{g.font=font;g.fillStyle=color||'#111';for(const l of wrapG(g,t,w)){await room(lh);g.font=font;g.fillStyle=color||'#111';g.fillText(l,x,y);y+=lh;}};
const head=async t=>{await room(80);y+=14;g.font='bold 32px Segoe UI,Arial';g.fillStyle='#2f3e46';g.fillText(t,M,y);y+=42;g.strokeStyle='#52796f';g.lineWidth=2;g.beginPath();g.moveTo(M,y-4);g.lineTo(W-M,y-4);g.stroke();y+=8;};
const names=ids=>[...new Set(ids)].map(i=>people.get(i)).filter(Boolean);
for(let pi=0;pi<n;pi++){const p=list[pi];cur=p;if(progress)progress(pi+1,n);newPage();start.set(p.id,pageNo);
await para(fullName(p),'bold 58px Segoe UI,Arial',M,W-2*M,70,'#111');y+=10;
const im=p.photo?await loadImg(p.photo):null;let photoBottom=y;const fx=im?M+330:M,fw=W-M-fx;
if(im){const bw=300,bh=380,k=Math.min(bw/im.naturalWidth,bh/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;g.drawImage(im,M,y,w,h);g.strokeStyle='#bbb';g.lineWidth=1;g.strokeRect(M,y,w,h);photoBottom=y+h;}
const facts=[];const f=(k,v)=>{if(v)facts.push([k,v]);};
f('Пол',p.gender==='М'?'мужской':p.gender==='Ж'?'женский':'');f('Родился(ась)',[dBirth(p),plShow(p.place)].filter(Boolean).join(', '));f('Умер(ла)',[dDeath(p),plShow(p.deathPlace)].filter(Boolean).join(', '));f('Захоронение',plShow(p.burial));
const ag=ageOf(p);if(ag)f(p.death?'Прожито':'Возраст',ag.n+' '+yearsWord(ag.n)+(ag.approx?' (по годам)':''));if((p.tags||[]).length)f('Метки',p.tags.join(', '));for(const k of Object.keys(p.custom||{}))f(k,p.custom[k]);
for(const[k,v]of facts){await para(k+': '+v,'28px Segoe UI,Arial',fx,fw,38);}
y=Math.max(y,photoBottom)+10;
const par=names(parentsOf(p.id)),sps=names(spousesOf(p.id)),chs=names(rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b)),sib=names(par.flatMap(a=>rels.filter(r=>r.kind==='parent'&&r.a===a.id).map(r=>r.b)).filter(i=>i!==p.id));
if(par.length||sps.length||chs.length||sib.length){await head('Семья');
if(par.length)await para('Родители: '+par.map(fullName).join('; '),'28px Segoe UI,Arial',M,W-2*M,38);
for(const s of sps)await para('Супруг(а): '+fullName(s)+spouseSuffix(spouseRel(p.id,s.id)),'28px Segoe UI,Arial',M,W-2*M,38);
if(chs.length)await para('Дети: '+chs.map(fullName).join('; '),'28px Segoe UI,Arial',M,W-2*M,38);
if(sib.length)await para('Братья и сёстры: '+sib.map(fullName).join('; '),'28px Segoe UI,Arial',M,W-2*M,38);}
const ev=(p.events||[]).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||''));
if(ev.length){await head('События жизни');for(const e of ev)await para('• '+[fdp(e,'date'),e.type,plShow(e.place),e.text].filter(Boolean).join(' · '),'27px Segoe UI,Arial',M,W-2*M,36);}
if(p.notes){await head('Заметки');await para(__mdPlain(p.notes),'27px Segoe UI,Arial',M,W-2*M,36);}
const srcs=[p.birthSrc&&'Рождение: '+p.birthSrc,p.deathSrc&&'Смерть: '+p.deathSrc,p.sources&&'Прочее: '+p.sources];for(const s of sps){const r=spouseRel(p.id,s.id);if(r&&r.src)srcs.push('Союз с '+fullName(s)+': '+r.src);}
if(srcs.some(Boolean)){await head('Источники');for(const s of srcs.filter(Boolean))await para(s,'25px Segoe UI,Arial',M,W-2*M,34,'#333');}
const gal=(p.gallery||[]),gi=gal.filter(x=>(x.mime||'').startsWith('image/')),gd=gal.filter(x=>!(x.mime||'').startsWith('image/'));
if(gal.length){await head('Фото и документы');
for(let i=0;i<gi.length;i+=4){await room(300);const row=gi.slice(i,i+4);let x=M;for(const it of row){const img=await loadImg(it.data);if(img){const k=Math.min(240/img.naturalWidth,200/img.naturalHeight);g.drawImage(img,x,y,img.naturalWidth*k,img.naturalHeight*k);}
g.font='20px Segoe UI,Arial';g.fillStyle='#333';const cap=fitTxt(g,it.cap||it.name,240);g.fillText(cap,x,y+206);x+=275;}y+=245;}
for(const it of gd)await para('Документ: '+(it.cap?it.cap+' — ':'')+it.name,'24px Segoe UI,Arial',M,W-2*M,32,'#333');}
await endPage();cur=null;}
const front=[];
{const c0=document.createElement('canvas');c0.width=W;c0.height=H;const g0=c0.getContext('2d');g0.fillStyle='#fff';g0.fillRect(0,0,W,H);g0.fillStyle='#2f3e46';g0.fillRect(0,0,W,380);g0.fillStyle='#fff';g0.textAlign='center';g0.textBaseline='top';g0.font='bold 96px Segoe UI,Arial';g0.fillText('Семейная книга',W/2,150);
g0.fillStyle='#111';g0.font='44px Segoe UI,Arial';if(treeName)g0.fillText(treeName,W/2,520);g0.font='34px Segoe UI,Arial';g0.fillStyle='#444';g0.fillText('Людей в книге: '+n,W/2,640);g0.fillText('Составлено '+new Date().toLocaleDateString('ru-RU'),W/2,700);g0.fillText('Программа «Генеалогическое древо» '+APP_VERSION,W/2,760);front.push({jpg:await jpgBytes(c0),w:W,h:H});}
for(let cp=0;cp<cPages;cp++){const c1=document.createElement('canvas');c1.width=W;c1.height=H;const g1=c1.getContext('2d');g1.fillStyle='#fff';g1.fillRect(0,0,W,H);g1.textBaseline='top';g1.fillStyle='#2f3e46';g1.font='bold 44px Segoe UI,Arial';g1.fillText('Оглавление'+(cPages>1?' ('+(cp+1)+')':''),M,M);
const sl=list.slice(cp*rowsPerPage,(cp+1)*rowsPerPage),colW=(W-2*M-40)/2;sl.forEach((p,i)=>{const col=i<45?0:1,row=i%45,x=M+col*(colW+40),yy=M+90+row*30;g1.font='20px Segoe UI,Arial';g1.fillStyle='#111';g1.textAlign='left';g1.fillText(fitTxt(g1,fullName(p),colW-60),x,yy);g1.textAlign='right';g1.fillText(String(start.get(p.id)),x+colW,yy);});
g1.textAlign='center';g1.fillStyle='#777';g1.font='22px Segoe UI,Arial';g1.fillText(String(2+cp),W/2,H-70);front.push({jpg:await jpgBytes(c1),w:W,h:H});}
return pdfFromJpegs([...front,...pagesP]);}
$('#bBook').onclick=async()=>{if(!people.size){toast('Древо пустое',2000);return;}if(people.size>150&&!await askBox('В книге будет '+people.size+' страниц и файл может занять десятки мегабайт. Продолжить?',{ok:'Продолжить'}))return;
toast('Собираю книгу…',60000);try{const b=await makeBook((i,n)=>{if(i%5===0)toast('Собираю книгу: '+i+' из '+n,60000);});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='family-book-'+new Date().toISOString().slice(0,10)+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000);toast('Семейная книга сохранена: '+(b.size/1048576).toFixed(1)+' МБ',5000);}catch(e){toast('Не удалось собрать книгу: '+e.message,6000);}};

