

/* ===== v2.3.1: три меню ===== */
(function(){const wraps=[...document.querySelectorAll('.mwrap')];
const closeAll=ex=>wraps.forEach(w=>{if(w!==ex)w.querySelector('.mmenu').classList.remove('open');});
wraps.forEach(w=>{const b=w.querySelector(':scope>button'),m=w.querySelector('.mmenu');
if(w.id==='setWrap')b.addEventListener('click',()=>closeAll(w));
else b.addEventListener('click',e=>{e.stopPropagation();closeAll(w);m.classList.toggle('open');});
m.addEventListener('click',e=>{if(e.target.closest('.subhead'))return;setTimeout(()=>m.classList.remove('open'),0);});});
document.querySelectorAll('.subhead').forEach(sh=>sh.addEventListener('click',e=>{e.stopPropagation();sh.classList.toggle('open');sh.nextElementSibling.classList.toggle('open');}));
document.addEventListener('click',e=>{if(!e.target.closest('.mwrap'))closeAll(null);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll(null);});})();
