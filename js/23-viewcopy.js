/* ===== v4.10: просмотр копии из папки в режиме «Только просмотр» ===== */
(function(){
const FN='family_tree_backup.json';
let viewing=false,busy=false,mineSnap=null,lastInfo='';
const pad=n=>String(n).padStart(2,'0');
const hm=t=>{const d=new Date(t);return pad(d.getDate())+'.'+pad(d.getMonth()+1)+' '+pad(d.getHours())+':'+pad(d.getMinutes());};
const isRO=()=>!!(window.__lockApi&&window.__lockApi.RO);
const emp=v=>v==null||v===''||v===false||(Array.isArray(v)&&!v.length)||(typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).length);
const sig=p=>{const o={};for(const k of Object.keys(p).sort())if(k!=='photo'&&k!=='gallery'&&k!=='x'&&k!=='y'&&!emp(p[k]))o[k]=p[k];return JSON.stringify(o)+'|'+(p.photo||'').length+'|'+(p.gallery||[]).length;};
async function getDir(){if(window.__testDir)return window.__testDir;let h=null;try{h=await tx('meta','readonly',s=>s.get('dir'));}catch(e){}
if(h){let perm='denied';try{perm=await h.queryPermission({mode:'read'});if(perm!=='granted')perm=await h.requestPermission({mode:'read'});}catch(e){}if(perm==='granted')return h;}
if(!window.showDirectoryPicker)return null;
return await window.showDirectoryPicker({id:'familytree',mode:'read'});}
async function readCopy(dir){let fh;try{fh=await dir.getFileHandle(FN);}catch(_){const names=[];for await(const[n]of dir.entries())if(/^family_tree_backup_.*\.json$/.test(n))names.push(n);names.sort();if(!names.length)return null;fh=await dir.getFileHandle(names[names.length-1]);}
const f=await fh.getFile(),text=await f.text();let R;try{R=JSON.parse(text);}catch(e){return{bad:true};}
if(!R||!Array.isArray(R.people)||!Array.isArray(R.rels))return{bad:true};return{R,lm:f.lastModified,name:fh.name};}
function bar(){let b=document.getElementById('vc27');if(!b){b=document.createElement('div');b.id='vc27';document.body.appendChild(b);}return b;}
function showBar(){const b=bar();b.innerHTML='<span></span><button type="button" data-a="r">Обновить копию</button><button type="button" data-a="m">Вернуть мою версию</button>';
b.firstChild.textContent=lastInfo;b.querySelector('[data-a=r]').onclick=()=>viewCopy();b.querySelector('[data-a=m]').onclick=()=>exitView(true);b.style.display='flex';
const ro=document.getElementById('ro27');if(ro)ro.style.visibility='hidden';}
function hideBar(){const b=document.getElementById('vc27');if(b)b.style.display='none';const ro=document.getElementById('ro27');if(ro)ro.style.visibility='';}
async function exitView(msg){if(!viewing)return;viewing=false;mineSnap=null;hideBar();try{await loadAll();fit();}catch(e){}if(msg)toast('Показана ваша версия',2500);}
async function viewCopy(){if(busy)return;if(!isRO()){toast('Просмотр копии доступен в режиме «Только просмотр»',3500);return;}busy=true;
try{const dir=await getDir();if(!dir){toast('Папка копий не выбрана или нет доступа',4000);return;}
const r=await readCopy(dir);if(!r){toast('В папке «'+dir.name+'» нет копий',4000);return;}
if(r.bad){toast('Файл копии сейчас записывается или повреждён. Повторите через минуту.',5000);return;}
const R=r.R;
if(!viewing){mineSnap=new Map([...people.values()].map(p=>[p.id,sig(p)]));}
const keep=sel;
people=new Map(R.people.map(p=>{if(!p.gallery)p.gallery=[];return[p.id,p];}));rels=R.rels.slice();
msel.clear();if(hl)clearHl();if(!people.has(keep))sel=null;imgs.clear();updateBadge();if(window.UNDO)UNDO.reset();draw();if(!viewing)fit();
viewing=true;
let add=0,chg=0,del=0;for(const p of people.values()){if(!mineSnap.has(p.id))add++;else if(mineSnap.get(p.id)!==sig(p))chg++;}for(const id of mineSnap.keys())if(!people.has(id))del++;
lastInfo='Копия из папки «'+dir.name+'» от '+hm(r.lm)+': '+people.size+' чел.; относительно вашей версии новых '+add+', изменено '+chg+', удалено '+del+'.';
showBar();toast('Показана копия из папки от '+hm(r.lm),3500);}
catch(e){if(e&&e.name!=='AbortError')toast('Не удалось показать копию: '+(e.message||e),5000);}
finally{busy=false;}}
window.__viewCopy=viewCopy;
setInterval(()=>{if(viewing&&!isRO())exitView(false);},400);
})();
