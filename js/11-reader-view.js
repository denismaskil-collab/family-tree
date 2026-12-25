/* ===== Версия для чтения (один HTML) ===== */
function __viewer(D){const $=s=>document.querySelector(s),P=new Map(D.people.map(p=>[p.id,p])),CW=270,CH=170,FX=1.4,FY=1.8;for(const p of D.people)if(p.x!=null){p.x*=FX;p.y*=FY;}
{const xs=D.people.filter(p=>p.x!=null);if(xs.length){D.minx=Math.min(...xs.map(p=>p.x))-40;D.miny=Math.min(...xs.map(p=>p.y))-40;D.w=Math.max(...xs.map(p=>p.x))+CW+40-D.minx;D.h=Math.max(...xs.map(p=>p.y))+CH+40-D.miny;}}let s=1,ox=0,oy=0,sel=null,dpr=1,raf=0;const stage=$('#stage'),cv=$('#cv'),ctx=cv.getContext('2d');
if(!ctx.roundRect)ctx.roundRect=function(x,y,w,h,r){this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();};
const T={m:'#dbe9fb',f:'#fbe0ea',n:'#eee',edge:'#444',sel:'#d33',line:'#555',sp:'#b03060',div:'#888',text:'#111',sub:'#444'};
const nm=p=>[p.last,p.first,p.middle].filter(Boolean).join(' ')+(p.maiden?' ('+p.maiden+')':'')||'Без имени';
const fd=x=>{const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(x||'');return m?[m[3],m[2],m[1]].filter(Boolean).join('.'):(x||'');};
const imgs=new Map(),getImg=p=>{if(!p.photo)return null;let im=imgs.get(p.id);if(!im){im=new Image();im.onload=()=>req();im.src=p.photo;imgs.set(p.id,im);}return im.complete&&im.naturalWidth?im:null;};
function req(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});}
function size(){dpr=window.devicePixelRatio||1;cv.width=Math.round(stage.clientWidth*dpr);cv.height=Math.round(stage.clientHeight*dpr);}
function wrapHard(t,maxW){const out=[];let line='';for(const w of t.split(/\s+/).filter(Boolean)){if(ctx.measureText(w).width>maxW){if(line){out.push(line);line='';}let ch='';for(const c of w){if(ch&&ctx.measureText(ch+c).width>maxW){out.push(ch);ch=c;}else ch+=c;}line=ch;continue;}const tt=line?line+' '+w:w;if(line&&ctx.measureText(tt).width>maxW){out.push(line);line=w;}else line=tt;}if(line)out.push(line);return out;}
function fitName(name,maxW,maxH){let res;for(const fs of[13,12,11,10,9]){ctx.font='bold '+fs+'px Segoe UI,Arial';const lh=fs+3,max=Math.max(1,Math.floor(maxH/lh)),lines=wrapHard(name,maxW);res={lines,lh,fs};if(lines.length<=max)return res;if(fs===9){const L=lines.slice(0,max);let last=L[max-1];while(last.length>1&&ctx.measureText(last+'…').width>maxW)last=last.slice(0,-1);L[max-1]=last+'…';res.lines=L;}}return res;}
function draw(){dpr=window.devicePixelRatio||1;const W=stage.clientWidth,H=stage.clientHeight,pw=Math.round(W*dpr),ph=Math.round(H*dpr);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;}ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.translate(ox,oy);ctx.scale(s,s);
const lw=Math.max(2,1.3/s),vx0=-ox/s-20,vy0=-oy/s-20,vx1=vx0+W/s+40,vy1=vy0+H/s+40,vis=(x0,y0,x1,y1)=>!(Math.max(x0,x1)<vx0||Math.min(x0,x1)>vx1||Math.max(y0,y1)<vy0||Math.min(y0,y1)>vy1);
for(const r of D.sprels){const a=P.get(r.a),b=P.get(r.b);if(!a||!b||a.x==null||b.x==null)continue;const[l,rr]=a.x<b.x?[a,b]:[b,a],x1=l.x+CW,y1=l.y+CH/2,x2=rr.x,y2=rr.y+CH/2;if(!vis(x1,Math.min(y1,y2),x2,Math.max(y1,y2)))continue;const dx=Math.max(30,Math.abs(x2-x1)/2),st=r.status||'married';ctx.strokeStyle=st==='divorced'?T.div:T.sp;ctx.lineWidth=lw;ctx.setLineDash(st==='divorced'?[8,6]:[]);
for(const d of(st==='partner'?[0]:[-2.5,2.5])){ctx.beginPath();ctx.moveTo(x1,y1+d);if(D.curved&&y1!==y2)ctx.bezierCurveTo(x1+dx,y1+d,x2-dx,y2+d,x2,y2+d);else ctx.lineTo(x2,y2+d);ctx.stroke();}ctx.setLineDash([]);}
ctx.strokeStyle=T.line;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round';
for(const c of D.people){if(c.x==null)continue;const ps=c.par.map(i=>P.get(i)).filter(p=>p&&p.x!=null),used=new Set();if(!ps.length)continue;
const link=(sx,sy)=>{const tx=c.x+CW/2,ty=c.y,m=(sy+ty)/2;if(!vis(sx,sy,tx,ty))return;ctx.beginPath();ctx.moveTo(sx,sy);if(D.curved)ctx.bezierCurveTo(sx,m,tx,m,tx,ty);else{ctx.lineTo(sx,m);ctx.lineTo(tx,m);ctx.lineTo(tx,ty);}ctx.stroke();};
outer:for(const a of ps)for(const b of ps){if(a.id<b.id&&a.sp.includes(b.id)&&a.y===b.y){link((a.x+b.x)/2+CW/2,a.y+CH/2);used.add(a.id);used.add(b.id);break outer;}}
for(const a of ps)if(!used.has(a.id))link(a.x+CW/2,a.y+CH);}
const tr=(t,w)=>{if(ctx.measureText(t).width<=w)return t;while(t.length>1&&ctx.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…';};
for(const p of D.people){if(p.x==null||p.x>vx1||p.y>vy1||p.x+CW<vx0||p.y+CH<vy0)continue;
ctx.save();if(s>.3){ctx.shadowColor='rgba(0,0,0,.2)';ctx.shadowBlur=9;ctx.shadowOffsetY=2;}ctx.fillStyle={'М':T.m,'Ж':T.f}[p.gender]||T.n;ctx.beginPath();ctx.roundRect(p.x,p.y,CW,CH,12);ctx.fill();ctx.restore();
ctx.strokeStyle=p.id===sel?T.sel:T.edge;ctx.lineWidth=p.id===sel?4:1;ctx.beginPath();ctx.roundRect(p.x,p.y,CW,CH,12);ctx.stroke();
if(p.cc){ctx.save();ctx.beginPath();ctx.roundRect(p.x,p.y,CW,CH,12);ctx.clip();ctx.fillStyle=p.cc;ctx.fillRect(p.x,p.y,9,CH);ctx.restore();}
if(s<=.2)continue;
const q=94,im=s>.12?getImg(p):null;ctx.save();ctx.beginPath();ctx.roundRect(p.x+12,p.y+12,q,q,9);ctx.clip();
if(im){const r=Math.min(im.naturalWidth,im.naturalHeight);ctx.drawImage(im,(im.naturalWidth-r)/2,(im.naturalHeight-r)/2,r,r,p.x+12,p.y+12,q,q);}
else{ctx.fillStyle='rgba(0,0,0,.08)';ctx.fillRect(p.x+12,p.y+12,q,q);if(!p.photo){ctx.fillStyle='rgba(0,0,0,.32)';ctx.font='bold 34px Segoe UI,Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(((p.first||'')[0]||'')+((p.last||'')[0]||''),p.x+12+q/2,p.y+12+q/2);}}
ctx.restore();
ctx.save();ctx.beginPath();ctx.rect(p.x+2,p.y+2,CW-4,CH-4);ctx.clip();ctx.textAlign='left';ctx.textBaseline='top';const tx=p.x+116,maxW=p.x+CW-10-tx;
ctx.fillStyle=T.text;const fit=fitName(nm(p),maxW,64);ctx.font='bold '+(fit.fs+2)+'px Segoe UI,Arial';const lh=fit.lh+2;fit.lines.slice(0,3).forEach((l,i)=>ctx.fillText(tr(l,maxW),tx,p.y+12+i*lh));
let yy=p.y+12+Math.min(3,fit.lines.length)*lh+3;const dt=p.dt||'';
if(dt){let fs=13;ctx.font=fs+'px Segoe UI,Arial';while(fs>9&&ctx.measureText(dt).width>maxW){fs--;ctx.font=fs+'px Segoe UI,Arial';}ctx.fillStyle=T.sub;ctx.fillText(dt,tx,yy);yy+=fs+4;}
if(s>.45&&p.agt){ctx.font='italic 12px Segoe UI,Arial';ctx.fillStyle='#6a6a6a';ctx.fillText(tr(p.agt,maxW),tx,yy);}
if(s>.45){const L=[];if(p.place)L.push('р.: '+p.place);if(p.deathPlace)L.push('ум.: '+p.deathPlace);else if(p.burial)L.push('похор.: '+p.burial);
if(L.length||(s>.9&&(p.tags||[]).length)){ctx.strokeStyle='rgba(0,0,0,.14)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x+12,p.y+114);ctx.lineTo(p.x+CW-12,p.y+114);ctx.stroke();}
ctx.font='12px Segoe UI,Arial';ctx.fillStyle='#333';L.slice(0,2).forEach((t,i)=>ctx.fillText(tr(t,CW-24),p.x+12,p.y+119+i*16));
if(s>.9&&(p.tags||[]).length){let cx=p.x+12;const cy=p.y+CH-22;ctx.font='10.5px Segoe UI,Arial';for(const t of p.tags.slice(0,4)){const w=ctx.measureText(t).width+12;if(cx+w>p.x+CW-10)break;ctx.fillStyle='rgba(47,95,85,.16)';ctx.beginPath();ctx.roundRect(cx,cy,w,16,8);ctx.fill();ctx.fillStyle='#2f5f55';ctx.fillText(t,cx+6,cy+2.5);cx+=w+5;}}}
ctx.restore();}}
function apply(){req();}
function fitV(){s=Math.min(stage.clientWidth/D.w,stage.clientHeight/D.h,1);ox=(stage.clientWidth-D.w*s)/2-D.minx*s;oy=(stage.clientHeight-D.h*s)/2-D.miny*s;req();}
const dos=$('#dos');let stk=[],curD=0;
const PC={place:async pl=>{const r=(D.pl||{})[pl]||{};return{ll:r.ll||null,q:r.q||pl,now:r.now||'',byLL:!!r.byLL};}};
const CT={md:__mdHtml,photo:id=>(P.get(id)||{}).photo||'',openViewer:(l,i)=>openViewer(l,i),openPlace:pl=>__dosMap(pl,PC),openPerson:id=>{show(id);center(id);},close:()=>closeDos()};
function paintD(){const M=D.M[curD];if(!M)return;const bk=stk.length?stk[stk.length-1]:null;__dosRender(dos,M,Object.assign({},CT,{back:bk?goBackD:null,backName:bk&&P.get(bk.id)?nm(P.get(bk.id)):''}));}
function goBackD(){const t=stk.pop();if(!t)return;curD=t.id;sel=t.id;paintD();const m=dos.querySelector('main');if(m)m.scrollTo({top:t.top,behavior:'instant'});req();}
function closeDos(){dos.classList.remove('open');stk=[];req();}
function show(id){const p=P.get(id);if(!p||!D.M||!D.M[id])return;const open=dos.classList.contains('open');if(open&&curD&&curD!==id){const m0=dos.querySelector('main');stk.push({id:curD,top:m0?m0.scrollTop:0});}else if(!open)stk=[];sel=id;curD=id;dos.classList.add('open');paintD();const m=dos.querySelector('main');if(m)m.scrollTo({top:0,behavior:'instant'});req();}
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape'&&dos.classList.contains('open'))closeDos();else if(e.altKey&&e.key==='ArrowLeft'&&stk.length){e.preventDefault();goBackD();}});
function center(id){const p=P.get(id);if(!p||p.x==null)return;s=Math.max(s,.8);ox=stage.clientWidth/2-(p.x+CW/2)*s;oy=stage.clientHeight/2-(p.y+CH/2)*s;req();}
function list(q){const ul=$('#list');ul.innerHTML='';q=(q||'').toLowerCase();for(const p of D.people.slice().sort((a,b)=>nm(a).localeCompare(nm(b),'ru'))){if(q&&!nm(p).toLowerCase().includes(q))continue;const li=document.createElement('li');li.textContent=nm(p)+(p.birth?' · '+p.birth.slice(0,4):'');li.onclick=()=>{show(p.id);center(p.id);};ul.appendChild(li);}}
$('#q').oninput=e=>list(e.target.value);list('');
function zoomAt(x,y,f){const ns=Math.max(.03,Math.min(6,s*f)),k=ns/s;ox=x-(x-ox)*k;oy=y-(y-oy)*k;s=ns;req();}
stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,e.deltaY<0?1.15:1/1.15);},{passive:false});
const ptrs=new Map();let mv=0,pd=0;
stage.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button'))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});mv=0;stage.setPointerCapture(e.pointerId);if(ptrs.size===2){const[a,b]=[...ptrs.values()];pd=Math.hypot(a.x-b.x,a.y-b.y);}});
stage.addEventListener('pointermove',e=>{const q=ptrs.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;
if(ptrs.size===2){const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=stage.getBoundingClientRect();if(pd)zoomAt((a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top,d/pd);pd=d;mv+=10;return;}
mv+=Math.abs(dx)+Math.abs(dy);ox+=dx;oy+=dy;req();});
const up=e=>{const was=ptrs.has(e.pointerId);ptrs.delete(e.pointerId);pd=0;if(!was||ptrs.size||mv>5||e.type==='pointercancel')return;const r=stage.getBoundingClientRect(),x=(e.clientX-r.left-ox)/s,y=(e.clientY-r.top-oy)/s;for(const p of D.people.slice().reverse()){if(p.x==null)continue;if(x>=p.x&&x<=p.x+CW&&y>=p.y&&y<=p.y+CH){show(p.id);return;}}};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
$('#fit').onclick=fitV;window.addEventListener('resize',()=>{size();fitV();});if(window.ResizeObserver)new ResizeObserver(()=>req()).observe(stage);size();fitV();window.__viewerApi={zoomAt,center,show,get s(){return s;}};}
function __shrinkImg(data,max,q){return new Promise(res=>{const im=new Image();im.onload=()=>{try{const w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,max/Math.max(w,h));if(k===1&&data.length<300*1024){res(data);return;}const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);const o=cv.toDataURL('image/jpeg',q);res(o.length<data.length?o:data);}catch(e){res(data);}};im.onerror=()=>res(data);im.src=data;});}
function viewOpts(base,list){return new Promise(res=>{let o={mode:'shrink',living:false};try{o={...o,...JSON.parse(localStorage.getItem('viewOpts')||'{}')};}catch(e){}
const d=__mkAskDlg();d.style.maxWidth='min(520px,94vw)';const T=document.createElement('div');T.style.cssText='font-weight:700;margin-bottom:8px';T.textContent='Версия для чтения: файлы';d.appendChild(T);
const mkR=(v,t)=>{const l=document.createElement('label');l.style.cssText='display:block;margin:6px 0;cursor:pointer';const r=document.createElement('input');r.type='radio';r.name='vfm';r.value=v;r.checked=o.mode===v;l.append(r,document.createTextNode(' '+t));d.appendChild(l);return r;};
const r1=mkR('none','Без файлов (только главное фото)'),r2=mkR('shrink','Фото сжать, документы оставить как есть'),r3=mkR('all','Всё как есть');
const l2=document.createElement('label');l2.style.cssText='display:block;margin:10px 0 4px;cursor:pointer';const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!o.living;l2.append(cb,document.createTextNode(' Включать файлы живых людей'));d.appendChild(l2);
const est=document.createElement('div');est.style.cssText='margin:10px 0;font-size:14px;opacity:.85';d.appendChild(est);
const mb=n=>(n/1048576).toFixed(1)+' МБ';
const calc=()=>{const m=r1.checked?'none':r2.checked?'shrink':'all';let t=base;for(const f of list){if(m==='none')break;if(f.liv&&!cb.checked)continue;t+=(m==='shrink'&&f.img)?Math.min(f.len,300*1024):f.len;}est.textContent='Размер файла: ≈ '+mb(t)+(m==='shrink'?' (точный размер будет известен после сжатия)':'');};
[r1,r2,r3,cb].forEach(x=>x.onchange=calc);calc();
const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;justify-content:flex-end;margin-top:12px';const no=document.createElement('button'),yes=document.createElement('button');no.type=yes.type='button';no.textContent='Отмена';yes.textContent='Сохранить';__askBtns(no,yes);
let done=false;const fin=v=>{if(done)return;done=true;try{d.close();}catch(e){}d.remove();res(v);};
no.onclick=()=>fin(null);yes.onclick=()=>{const v={mode:r1.checked?'none':r2.checked?'shrink':'all',living:cb.checked};try{localStorage.setItem('viewOpts',JSON.stringify(v));}catch(e){}fin(v);};
d.addEventListener('cancel',e=>{e.preventDefault();fin(null);});d.addEventListener('keydown',e=>e.stopPropagation());row.append(no,yes);d.appendChild(row);document.body.appendChild(d);try{d.showModal();}catch(e){d.setAttribute('open','');}yes.focus();});}
async function exportView(){const ps=[...people.values()].filter(p=>p.x!=null);if(!ps.length){toast('Древо пустое',2000);return;}
try{const M=40,minx=Math.min(...ps.map(p=>p.x))-M,miny=Math.min(...ps.map(p=>p.y))-M,w=Math.max(...ps.map(p=>p.x))+CW+M-minx,h=Math.max(...ps.map(p=>p.y))+CH+M-miny;
const live=window.__isLiving||(p=>!isDead(p));
const D={name:treeName||'Генеалогическое древо',w:w,h:h,minx:minx,miny:miny,curved:curved,sprels:rels.filter(r=>r.kind==='spouse').map(r=>({a:r.a,b:r.b,status:r.status||'married'})),
people:[...people.values()].map(p=>({id:p.id,gender:p.gender,dt:cardDates(p),agt:(ag=>ag?((p.death?'прожито ':'')+(ag.approx?'≈':'')+ag.n+' '+yearsWord(ag.n)):'')(ageOf(p)),cc:(window.cardColor?cardColor(p):''),last:p.last,first:p.first,middle:p.middle,maiden:p.maiden,birth:p.birth,death:p.death,birthUnk:p.birthUnk,deathUnk:p.deathUnk,place:plShow(p.place),deathPlace:plShow(p.deathPlace),burial:plShow(p.burial),photo:p.photo,x:p.x,y:p.y,tags:p.tags||[],par:parentsOf(p.id),sp:spousesOf(p.id),ch:rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b)})),M:{},pl:{}};
for(const p of people.values())D.M[p.id]=__dosModel(p,[]);
const geo=window.__geoGet?window.__geoGet():{};
const addPl=pl=>{pl=(pl||'').trim();if(!pl||D.pl[pl])return;const r=plFind(pl),q=(r&&(r.mapq||r.now))||pl;D.pl[pl]={ll:(r&&r.ll)||geo[q]||null,q,now:r&&r.now&&plNorm(r.now)!==plNorm(pl)?r.now:'',byLL:!!(r&&r.ll)};};
for(const p of people.values()){addPl(p.place);addPl(p.deathPlace);addPl(p.burial);for(const e of p.events||[])addPl(e.place);}
const list=[];for(const p of people.values())for(const f of p.gallery||[])list.push({len:(f.data||'').length,img:/^image\/(?!gif|svg)/.test(f.mime||''),liv:live(p)});
let opts={mode:'none',living:false};
if(list.length){opts=await viewOpts(JSON.stringify(D).length+130000,list);if(!opts){return;}}
toast('Готовлю версию для чтения…',60000);
if(opts.mode!=='none'){let n=0;const tot=list.filter(f=>opts.living||!f.liv).length;
for(const p of people.values()){if(live(p)&&!opts.living)continue;const out=[];for(const f of p.gallery||[]){let g={name:f.name,mime:f.mime,data:f.data,cap:f.cap||'',size:f.size};
if(opts.mode==='shrink'&&/^image\/(?!gif|svg)/.test(g.mime||'')){toast('Сжимаю файлы: '+(++n)+' из '+tot+'…',60000);g.data=await __shrinkImg(g.data,1600,.8);if(g.data.startsWith('data:image/jpeg'))g.mime='image/jpeg';}else n++;out.push(g);}
D.M[p.id].files=out;}}
const css='*{box-sizing:border-box}body{margin:0;font-family:Segoe UI,Arial,sans-serif;display:flex;height:100vh;background:#f4f1ea;color:#111}#side{width:260px;display:flex;flex-direction:column;border-right:1px solid #ccc;background:#fff}#side h1{font-size:16px;margin:0;padding:10px 12px;background:#2f3e46;color:#fff}#q{margin:8px;padding:6px;border:1px solid #bbb;border-radius:5px}#list{list-style:none;margin:0;padding:0;overflow:auto;flex:1}#list li{padding:6px 12px;border-bottom:1px solid #eee;cursor:pointer;font-size:14px}#list li:hover{background:#52796f22}#stage{flex:1;position:relative;overflow:hidden;touch-action:none;cursor:grab}#cv{position:absolute;left:0;top:0;width:100%;height:100%}#img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none}#fit{position:absolute;left:10px;top:10px;padding:6px 10px;border:0;border-radius:5px;background:#52796f;color:#fff;cursor:pointer;z-index:3}#det{display:none;width:300px;overflow:auto;background:#fff;border-left:1px solid #ccc;padding:12px;font-size:14px}#det img{width:100%;max-height:260px;object-fit:contain;margin-bottom:8px}#det h2{margin:0 0 6px;font-size:18px}#det .k{color:#666;font-size:12px;margin-top:8px}#det ul{margin:2px 0;padding-left:18px}#det li{cursor:pointer;color:#1d5a8a}#det li.plain{cursor:default;color:inherit}#det .md{line-height:1.5}#det .md p{margin:0 0 .6em}#det .md h4{margin:.8em 0 .3em;font-size:15px}#det .md ul{margin:.2em 0 .6em;padding-left:1.3em}#det .md li{cursor:default;color:inherit}#det .md blockquote{margin:.4em 0;padding:.1em .8em;border-left:3px solid #52796f}#det .md a{color:#1d5a8a}#det .md hr{border:0;border-top:1px solid #ccc}.mark{position:absolute;border:3px solid #d33;border-radius:8px;pointer-events:none}@media(max-width:800px){body{flex-direction:column}#side{width:100%;height:28vh}#det{width:100%;height:30vh;border-left:0}}';
const esc=t=>String(t).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]);
const pane='#dos{display:none;position:fixed;left:260px;top:0;right:0;bottom:0;z-index:20;flex-direction:column;background:#fff;color:#111;box-shadow:-6px 0 20px #0003}#dos.open{display:flex}@media(max-width:800px){#dos{left:0}}';
const html='<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(D.name)+'</title><style>'+css+__DOS_CSS+pane+'</style></head><body><div id="side"><h1>'+esc(D.name)+'</h1><input id="q" placeholder="Поиск по имени…"><ul id="list"></ul></div><div id="stage"><button id="fit">Показать всё</button><canvas id="cv"></canvas></div><div id="dos" class="dos"></div><script>'+__mdHtml.toString()+';'+__mkViewer.toString()+';const openViewer=__mkViewer();'+__dosRender.toString()+';'+__dosMap.toString()+';const D='+JSON.stringify(D).replace(/</g,'\\u003c')+';('+__viewer.toString()+')(D);<\/script></body></html>';
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download='family-tree-view-'+new Date().toISOString().slice(0,10)+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000);toast('Версия для чтения сохранена ('+(html.length/1048576).toFixed(1)+' МБ): один файл, открывается без интернета (кроме карты), редактировать в нём нельзя.',8000);}catch(e){toast('Не удалось подготовить: '+e.message,6000);}}
$('#bView').onclick=()=>window.exportView();
