/* ===== v6.1: лёгкая вёрстка заметок, удобный ввод и чтение ===== */
function __mdHtml(text,inl){
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[m]);
const il=s=>{const L=[],keep=h=>'\u0001'+(L.push(h)-1)+'\u0002';let t=esc(String(s).replace(/[\u0001\u0002]/g,''));
t=t.replace(/\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/gi,(m,a,u)=>keep('<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+a+'</a>'));
t=t.replace(/(^|[\s(])(https?:\/\/[^\s<]+?)(?=[.,;:!?)»]*(?:\s|$))/g,(m,p,u)=>p+keep('<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+u+'</a>'));
t=t.replace(/\*\*([^*\n]+?)\*\*/g,'<b>$1</b>');
t=t.replace(/(^|[\s(«;])_([^_\n]+?)_(?=$|[\s.,;:!?)»&])/g,'$1<i>$2</i>');
return t.replace(/\u0001(\d+)\u0002/g,(m,i)=>L[+i]);};
const lines=String(text==null?'':text).replace(/\r\n?/g,'\n').split('\n');
if(inl)return il(lines.join(' '));
const out=[];let para=[],list=null,quote=[];
const fP=()=>{if(para.length){out.push('<p>'+para.map(il).join('<br>')+'</p>');para=[];}};
const fL=()=>{if(list){out.push('<ul>'+list.map(x=>'<li>'+il(x)+'</li>').join('')+'</ul>');list=null;}};
const fQ=()=>{if(quote.length){out.push('<blockquote>'+quote.map(il).join('<br>')+'</blockquote>');quote=[];}};
const fl=()=>{fP();fL();fQ();};
for(const raw of lines){const ln=raw.replace(/\s+$/,'');let m;
if(!ln.trim()){fl();continue;}
if((m=/^#{1,6}\s+(.+)$/.exec(ln))){fl();out.push('<h4>'+il(m[1])+'</h4>');continue;}
if(/^\s*(-{3,}|_{3,})\s*$/.test(ln)){fl();out.push('<hr>');continue;}
if((m=/^\s*[-•]\s+(.+)$/.exec(ln))){fP();fQ();(list=list||[]).push(m[1]);continue;}
if((m=/^>\s?(.*)$/.exec(ln))){fP();fL();quote.push(m[1]);continue;}
fL();fQ();para.push(ln);}
fl();return out.join('');}
function __mdKind(l){let m;l=String(l);if((m=/^#{1,6}\s+(.+)$/.exec(l)))return['h',m[1]];if(/^\s*(-{3,}|_{3,})\s*$/.test(l))return['hr',''];if((m=/^\s*[-•]\s+(.+)$/.exec(l)))return['li',m[1]];if((m=/^>\s?(.*)$/.exec(l)))return['q',m[1]];return['p',l];}
function __mdPlain(t){return String(t||'').replace(/\r\n?/g,'\n').split('\n').map(l=>l.replace(/^#{1,6}\s+/,'').replace(/^\s*-\s+/,'• ').replace(/^>\s?/,'')).join('\n').replace(/\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/gi,'$1 ($2)').replace(/\*\*([^*\n]+?)\*\*/g,'$1').replace(/(^|[\s(«])_([^_\n]+?)_(?=$|[\s.,;:!?)»])/gm,'$1$2');}

/* ---------- окно чтения ---------- */
window.openNoteReader=function(id){const p=people.get(id);if(!p||!p.notes)return;
let d=document.getElementById('ntRead');if(!d){d=document.createElement('dialog');d.id='ntRead';document.body.appendChild(d);}
d.innerHTML='';const fs=()=>Math.max(14,Math.min(30,+localStorage.getItem('noteFs')||18));
const head=document.createElement('div');head.className='nthead';const h=document.createElement('h3');h.textContent=fullName(p);head.appendChild(h);
const body=document.createElement('div');body.className='md ntbig';body.innerHTML=__mdHtml(p.notes);body.style.fontSize=fs()+'px';
const mk=(t,tt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.title=tt;b.onclick=fn;head.appendChild(b);return b;};
const setF=n=>{localStorage.setItem('noteFs',String(Math.max(14,Math.min(30,n))));body.style.fontSize=fs()+'px';};
mk('A−','Мельче',()=>setF(fs()-2));mk('A+','Крупнее',()=>setF(fs()+2));
mk('Править','Открыть карточку для редактирования',()=>{d.close();(window.editPerson||window.openEditor)(id);});
mk('✕','Закрыть (Esc)',()=>d.close());
d.append(head,body);d.showModal();body.scrollTop=0;};

/* ---------- редактор заметки ---------- */
(function(){
const ta=document.querySelector('#f textarea[name=notes]');if(!ta)return;
const row=ta.parentElement,dlg=document.getElementById('dlg');
const wrap=document.createElement('div');wrap.id='ntWrap';
const tb=document.createElement('div');tb.className='nttb';
const area=document.createElement('div');area.className='ntbody';
const prev=document.createElement('div');prev.className='md ntprev';prev.style.display='none';
row.insertBefore(wrap,ta);area.appendChild(ta);area.appendChild(prev);wrap.append(tb,area);
function ins(s,e,t){const v=ta.value,want=v.slice(0,s)+t+v.slice(e);ta.focus();ta.setSelectionRange(s,e);try{document.execCommand('insertText',false,t);}catch(_){}if(ta.value!==want){ta.value=want;ta.setSelectionRange(s+t.length,s+t.length);ta.dispatchEvent(new Event('input',{bubbles:true}));}}
function wr(a,b){const s=ta.selectionStart,e=ta.selectionEnd,v=ta.value,sel=v.slice(s,e);
if(s===e&&v.slice(s,s+b.length)===b&&v.slice(0,s).lastIndexOf(a)>=v.lastIndexOf('\n',s-1)){ta.setSelectionRange(s+b.length,s+b.length);return;}
if(sel&&v.slice(s-a.length,s)===a&&v.slice(e,e+b.length)===b){ins(s-a.length,e+b.length,sel);ta.setSelectionRange(s-a.length,s-a.length+sel.length);return;}
if(sel&&sel.startsWith(a)&&sel.endsWith(b)&&sel.length>=a.length+b.length){const inner=sel.slice(a.length,sel.length-b.length);ins(s,e,inner);ta.setSelectionRange(s,s+inner.length);return;}
ins(s,e,a+sel+b);if(sel)ta.setSelectionRange(s+a.length,s+a.length+sel.length);else ta.setSelectionRange(s+a.length,s+a.length);}
function pre(prefix,strip){const v=ta.value,s=ta.selectionStart,e=ta.selectionEnd,ls=v.lastIndexOf('\n',s-1)+1;let le=v.indexOf('\n',e);if(le<0)le=v.length;
const ls_=v.slice(ls,le).split('\n'),all=ls_.every(l=>l.startsWith(prefix));
const nl=ls_.map(l=>all?l.slice(prefix.length):prefix+(strip?l.replace(strip,''):l)).join('\n');ins(ls,le,nl);ta.setSelectionRange(ls,ls+nl.length);}
async function link(){const s=ta.selectionStart,e=ta.selectionEnd,sel=ta.value.slice(s,e);const u=await askInput('Адрес ссылки (начинается с https://)','https://',{ok:'Вставить'});ta.focus();if(!u||!u.trim()||u.trim()==='https://')return;const t=sel||'ссылка';ins(s,e,'['+t+']('+u.trim()+')');}
function src(){const v=ta.value,add=(v&&!v.endsWith('\n\n')?(v.endsWith('\n')?'\n':'\n\n'):'')+'## Источник\nДокумент: \nДата: \nЧто найдено: ',s=v.length;ta.focus();ins(s,s,add);const c=s+add.indexOf('Документ: ')+10;ta.setSelectionRange(c,c);}
const B=[];function btn(t,tt,fn,cls){const b=document.createElement('button');b.type='button';b.textContent=t;b.title=tt;b.className='ntb'+(cls?' '+cls:'');b.onmousedown=e=>e.preventDefault();b.onclick=fn;tb.appendChild(b);return b;}
btn('Ж','Жирный (Ctrl+B)',()=>wr('**','**'),'b');btn('К','Курсив (Ctrl+I)',()=>wr('_','_'),'i');
btn('Заголовок','Заголовок раздела',()=>pre('## ',/^#{1,6}\s+/));btn('• Список','Маркированный список',()=>pre('- '));btn('❝ Цитата','Цитата из документа или письма',()=>pre('> '));
btn('Ссылка','Вставить ссылку (Ctrl+K)',link);btn('+ Источник','Вставить заготовку «Источник»',src);
const sp=document.createElement('span');sp.className='ntsp';tb.appendChild(sp);
const cnt=document.createElement('span');cnt.className='ntcnt';tb.appendChild(cnt);
const bp=btn('Предпросмотр','Как заметка будет выглядеть в карточке',()=>setPrev(prev.style.display==='none'));
const bf=btn('Развернуть','Редактировать на весь экран',()=>setFull(!wrap.classList.contains('full')));
function upd(){const v=ta.value;cnt.textContent=((v.replace(/^\s*(?:#{1,6}|[-•>])\s+/gm,'').replace(/\*\*/g,' ').trim().match(/\S+/g)||[]).length)+' сл.';if(prev.style.display!=='none')prev.innerHTML=v.trim()?__mdHtml(v):'<p style="opacity:.6">Пока пусто</p>';}
function split(){return wrap.classList.contains('full')&&innerWidth>=900;}
function setPrev(on){prev.style.display=on?'block':'none';bp.textContent=on?'Правка':'Предпросмотр';bp.classList.toggle('on',on);if(on)upd();ta.style.display=(on&&!split())?'none':'';area.classList.toggle('two',on&&split());if(!on)ta.focus();}
function setFull(on){wrap.classList.toggle('full',on);bf.textContent=on?'Свернуть':'Развернуть';const pv=prev.style.display!=='none';setPrev(pv);if(!pv)ta.focus();}
ta.addEventListener('input',upd);
ta.addEventListener('keydown',e=>{
if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey){if(e.code==='KeyB'){e.preventDefault();wr('**','**');return;}if(e.code==='KeyI'){e.preventDefault();wr('_','_');return;}if(e.code==='KeyK'){e.preventDefault();link();return;}}
if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.isComposing&&ta.selectionStart===ta.selectionEnd){const v=ta.value,c=ta.selectionStart,ls=v.lastIndexOf('\n',c-1)+1,line=v.slice(ls,c),m=/^(\s*[-•]\s+)(.*)$/.exec(line);
if(m){e.preventDefault();if(!m[2].trim()){ins(ls,c,'');}else ins(c,c,'\n'+m[1]);}}});
wrap.addEventListener('keydown',e=>{if(e.key==='Escape'&&wrap.classList.contains('full')){e.preventDefault();e.stopPropagation();setFull(false);}},true);
if(dlg){dlg.addEventListener('cancel',e=>{if(wrap.classList.contains('full')){e.preventDefault();e.stopImmediatePropagation();setFull(false);}},true);
dlg.addEventListener('close',()=>{if(wrap.classList.contains('full'))setFull(false);if(prev.style.display!=='none')setPrev(false);});
new MutationObserver(()=>{if(dlg.open)upd();}).observe(dlg,{attributes:true,attributeFilter:['open']});}
window.addEventListener('resize',()=>{if(prev.style.display!=='none')setPrev(true);});
upd();})();
