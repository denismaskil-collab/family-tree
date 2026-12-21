/* ===== Собственные окна подтверждения (вместо confirm) ===== */
function askBox(text,o){o=o||{};
return new Promise(function(resolve){
const prev=document.activeElement;
const d=document.createElement('dialog');d.setAttribute('role','alertdialog');d.className='askbox';
d.style.cssText='max-width:min(440px,92vw);width:92vw;padding:18px 20px';
const p=document.createElement('div');p.style.cssText='white-space:pre-line;line-height:1.45;margin-bottom:16px;font-size:15px';p.textContent=String(text);
const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap';
const no=document.createElement('button');no.type='button';no.textContent=o.cancel||'Отмена';
const yes=document.createElement('button');yes.type='button';yes.textContent=o.ok||'OK';
[no,yes].forEach(function(b){b.style.cssText='padding:9px 16px;border-radius:7px;border:1px solid #888;background:transparent;color:inherit;font:inherit;cursor:pointer;min-height:40px';});
if(o.danger){yes.style.background='#b3261e';yes.style.borderColor='#b3261e';yes.style.color='#fff';}
else{yes.style.background='#52796f';yes.style.borderColor='#52796f';yes.style.color='#fff';}
let done=false;
function fin(v){if(done)return;done=true;try{d.close();}catch(e){}d.remove();try{if(prev&&prev.focus&&document.contains(prev))prev.focus();}catch(e){}resolve(v);}
no.onclick=function(){fin(false);};yes.onclick=function(){fin(true);};
d.addEventListener('cancel',function(e){e.preventDefault();fin(false);});
d.addEventListener('click',function(e){if(e.target===d)fin(false);});
d.addEventListener('keydown',function(e){e.stopPropagation();});
row.append(yes,no);d.append(p,row);document.body.appendChild(d);
try{d.showModal();}catch(e){d.setAttribute('open','');}
no.focus();
});}
