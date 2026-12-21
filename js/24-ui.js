/* ===== v4.10.1: панель справа и карточка редактирования ===== */
(function(){
const KEY='infoCol';
const colState=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return{};}};
const setCol=(k,v)=>{const s=colState();s[k]=v;try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}};
const FOLD={'Хроника жизни':'chron','События жизни':'events','Задачи по поиску':'tasks'};
window.infoFinish=function(el,p){
const ed=[...el.children].find(n=>n.tagName==='BUTTON'&&n.classList.contains('ed')&&n.textContent==='Редактировать');
const bio=[...el.children].find(n=>n.tagName==='BUTTON'&&n.textContent==='Составить биографию');
const tk=[...el.children].find(n=>n.tagName==='BUTTON'&&n.textContent==='+ Задача по поиску');
const bar=document.createElement('div');bar.className='ibar';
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
