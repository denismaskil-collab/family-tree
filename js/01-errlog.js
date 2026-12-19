
/* ===== v4.0.1: журнал ошибок (перехват) ===== */
(function(){const KEY='errLog',MAX=40,bc=[];let log=[];try{log=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(log))log=[];}catch(e){log=[];}
window.__errLog=log;window.__bc=bc;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(log));}catch(e){}};
const clean=s=>String(s||'').replace(/(?:file|https?|blob):\/\/[^\s)]*\//g,'').replace(/\s+/g,' ').trim();
function add(kind,msg,src,stack){msg=clean(msg).slice(0,300);if(!msg||msg==='ro'||/ResizeObserver loop/.test(msg)||/^Script error\.?$/.test(msg))return;if(/extension:\/\//.test(String(src||'')+String(stack||'')))return;
const last=log[log.length-1];if(last&&last.m===msg&&last.k===kind){last.n=(last.n||1)+1;last.t=Date.now();save();window.dispatchEvent(new Event('errlog'));return;}
log.push({t:Date.now(),k:kind,m:msg,s:clean(src).slice(0,80),st:String(stack||'').split('\n').slice(0,4).map(x=>clean(x).slice(0,140)).join(' | '),bc:bc.slice(-6).join(' › '),n:1});while(log.length>MAX)log.shift();save();window.dispatchEvent(new Event('errlog'));}
window.addEventListener('error',e=>add('error',e.message,(e.filename||'')+':'+e.lineno+':'+e.colno,e.error&&e.error.stack));
window.addEventListener('unhandledrejection',e=>{const r=e.reason;add('promise',(r&&r.message)||r,'',r&&r.stack);});
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(!b)return;bc.push(b.id||(b.textContent||'').trim().slice(0,24)||'?');if(bc.length>12)bc.shift();},true);
window.__errAdd=add;})();
