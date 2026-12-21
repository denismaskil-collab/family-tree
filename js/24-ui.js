/* ===== v4.10.1: панель справа и карточка редактирования ===== */
(function(){
const KEY='infoCol';
const colState=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return{};}};
const setCol=(k,v)=>{const s=colState();s[k]=v;try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}};
const FOLD={'Хроника жизни':'chron','События жизни':'events','Задачи по поиску':'tasks'};
const hist=[];let lastShown=null,goingBack=false;
function goBack(){while(hist.length){const id=hist.pop();if(id!==sel&&people.has(id)){goingBack=true;try{centerOn(id);}finally{goingBack=false;}return;}}}
window.__navBack=goBack;
window.infoFinish=function(el,p){
if(lastShown!==p.id){if(lastShown&&people.has(lastShown)&&!goingBack&&hist[hist.length-1]!==lastShown){hist.push(lastShown);if(hist.length>30)hist.shift();}lastShown=p.id;}
const ed=[...el.children].find(n=>n.tagName==='BUTTON'&&n.classList.contains('ed')&&n.textContent==='Редактировать');
const bio=[...el.children].find(n=>n.tagName==='BUTTON'&&n.textContent==='Составить биографию');
const tk=[...el.children].find(n=>n.tagName==='BUTTON'&&n.textContent==='+ Задача по поиску');
const bar=document.createElement('div');bar.className='ibar';
const pv=hist.length&&people.get(hist[hist.length-1]);
if(pv){const bk=document.createElement('button');bk.type='button';bk.className='back';bk.textContent='←';bk.title='Назад к: '+fullName(pv)+' (Alt+←)';bk.onclick=goBack;bar.appendChild(bk);}
if(ed)bar.appendChild(ed);
if(bio){bio.textContent='Биография';bio.className='sec';bar.appendChild(bio);}
if(tk){tk.removeAttribute('style');tk.textContent='+ Задача';tk.title='Добавить задачу по поиску для этого человека';tk.className='sec';bar.appendChild(tk);}
const h3=el.querySelector('h3');if(h3&&h3.nextSibling)el.insertBefore(bar,h3.nextSibling);else el.appendChild(bar);
const st=colState();
for(const k of [...el.querySelectorAll('div.k')]){const id=FOLD[k.textContent];if(!id)continue;const ul=k.nextElementSibling;if(!ul||ul.tagName!=='UL')continue;
const n=ul.children.length,base=k.textContent;let open=st[id]===1;
const upd=()=>{ul.style.display=open?'':'none';k.textContent=(open?'▾ ':'▸ ')+base+' ('+n+')';};
k.style.cursor='pointer';k.title='Показать или скрыть';k.onclick=()=>{open=!open;setCol(id,open?1:0);upd();};upd();}
};
/* ---------- карточка редактирования ---------- */
const snap=d=>{const parts=[...d.querySelectorAll('input,select,textarea')].filter(e=>e.type!=='file'&&e.type!=='hidden'&&e.id!=='dp').map(e=>(e.type==='checkbox'||e.type==='radio')?(e.checked?'1':'0'):e.value);
const ph=d.querySelector('#ph');parts.push(ph?(ph.style.backgroundImage||'').length+'|'+(ph.querySelector('img')?ph.querySelector('img').src.length:0):'');
for(const id of ['galList','xEvList','rl','altBox'])parts.push((d.querySelector('#'+id)||{}).innerText||'');
return parts.join('\u0001');};
const grow=ta=>{if(!ta)return;ta.style.height='auto';ta.style.height=Math.min(Math.max(ta.scrollHeight+2,122),Math.round(innerHeight*.6))+'px';};
let base=null,asking=false;
const dlg=document.getElementById('dlg');
const dirty=()=>base!==null&&dlg.open&&snap(dlg)!==base;
async function tryClose(){if(asking)return;asking=true;try{if(!dirty()){dlg.close('cancel');return;}
const ok=await askBox('Закрыть карточку без сохранения? Внесённые изменения будут потеряны.',{ok:'Закрыть без сохранения',cancel:'Остаться',danger:true});
if(ok&&dlg.open)dlg.close('cancel');}finally{asking=false;}}
if(dlg){
dlg.addEventListener('cancel',e=>{if(dirty()){e.preventDefault();tryClose();}});
dlg.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[value=cancel]');if(!b)return;if(dirty()){e.preventDefault();e.stopImmediatePropagation();tryClose();}},true);
dlg.addEventListener('input',e=>{if(e.target&&e.target.name==='notes')grow(e.target);});
dlg.addEventListener('close',()=>{base=null;});
const _oe=window.openEditor;
if(typeof _oe==='function')window.openEditor=function(){const r=_oe.apply(this,arguments);base=null;setTimeout(()=>{if(dlg.open){grow(dlg.querySelector('[name=notes]'));base=snap(dlg);}},200);return r;};}
})();

/* ---------- поиск со списком, «назад» ---------- */
(function(){
const q=document.getElementById('q');if(!q)return;
const box=document.createElement('div');box.id='qres';box.style.display='none';document.body.appendChild(box);
let list=[],act=0;
const norm=x=>String(x||'').toLowerCase().replace(/ё/g,'е');
const yrs=p=>{const b=/^\s*(\d{4})/.exec(p.birth||''),d=/^\s*(\d{4})/.exec(p.death||'');return b&&d?' ('+b[1]+'–'+d[1]+')':b?' (р. '+b[1]+')':d?' (ум. '+d[1]+')':'';};
const hay=p=>norm([fullName(p),typeof altText==='function'?altText(p):'',p.maiden,(p.birth||'').slice(0,4),(p.death||'').slice(0,4),p.place,p.deathPlace].filter(Boolean).join(' '));
function find(qs){const t=norm(qs).split(/\s+/).filter(Boolean);if(!t.length)return[];const out=[];
for(const p of people.values()){const h=hay(p);if(!t.every(x=>h.includes(x)))continue;const nm=norm(fullName(p));let sc=0;if(t.every(x=>nm.includes(x)))sc+=2;if(nm.startsWith(t[0]))sc+=1;out.push([sc,p]);}
out.sort((a,b)=>b[0]-a[0]||fullName(a[1]).localeCompare(fullName(b[1]),'ru'));return out.map(x=>x[1]);}
function place(){const r=q.getBoundingClientRect(),w=Math.min(Math.max(r.width,320),innerWidth-16);box.style.width=w+'px';box.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+'px';box.style.top=(r.bottom+4)+'px';}
function hide(){box.style.display='none';}
function render(){box.innerHTML='';if(!q.value.trim()){hide();return;}
if(!list.length){const n=document.createElement('div');n.className='qn';n.textContent='Ничего не найдено';box.appendChild(n);}
list.slice(0,12).forEach((p,i)=>{const r=document.createElement('div');r.className='qr'+(i===act?' on':'');const a=document.createElement('b');a.textContent=fullName(p)+yrs(p);r.appendChild(a);
const sub=[p.maiden?'дев. '+p.maiden:'',p.place].filter(Boolean).join(' · ');if(sub){const s2=document.createElement('span');s2.textContent=sub;r.appendChild(s2);}
r.onmousedown=e=>{e.preventDefault();pick(p);};box.appendChild(r);});
if(list.length>12){const n=document.createElement('div');n.className='qn';n.textContent='… и ещё '+(list.length-12)+'. Уточните запрос.';box.appendChild(n);}
place();box.style.display='block';}
function pick(p){hide();q.blur();centerOn(p.id);}
q.addEventListener('input',()=>{list=find(q.value);act=0;render();});
q.addEventListener('focus',()=>{if(q.value.trim()){list=find(q.value);act=0;render();}});
q.addEventListener('blur',()=>setTimeout(hide,150));
q.addEventListener('keydown',e=>{
if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(box.style.display==='none'){list=find(q.value);act=0;render();}else{const n=Math.min(list.length,12);if(n){act=(act+(e.key==='ArrowDown'?1:-1)+n)%n;render();}}e.preventDefault();e.stopImmediatePropagation();return;}
if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();list=find(q.value);if(!q.value.trim())return;if(!list.length){toast('Не найдено',2500);return;}pick(list[Math.min(act,list.length-1)]);return;}
if(e.key==='Escape'){hide();}
},true);
window.addEventListener('resize',()=>{if(box.style.display!=='none')place();});
window.search=function(){if(!q.value.trim())return;const l=find(q.value);if(!l.length){toast('Не найдено',2500);return;}centerOn(l[0].id);};
try{search=window.search;}catch(e){}
document.addEventListener('keydown',e=>{if(e.altKey&&e.key==='ArrowLeft'&&!/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||'')&&!document.querySelector('dialog[open]')){e.preventDefault();window.__navBack();}});
})();
