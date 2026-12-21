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

/* ===== v4.11: окна ввода и сообщения (вместо prompt и alert) ===== */
function __mkAskDlg(){const d=document.createElement('dialog');d.setAttribute('role','alertdialog');d.className='askbox';d.style.cssText='max-width:min(440px,92vw);width:92vw;padding:18px 20px';return d;}
function __askBtns(no,yes,primaryDanger){[no,yes].forEach(function(b){b.style.cssText='padding:9px 16px;border-radius:7px;border:1px solid #888;background:transparent;color:inherit;font:inherit;cursor:pointer;min-height:40px';});yes.style.background='#52796f';yes.style.borderColor='#52796f';yes.style.color='#fff';}
function askInput(text,def,o){if(def&&typeof def==='object'){o=def;def='';}o=o||{};
return new Promise(function(resolve){
const prev=document.activeElement,d=__mkAskDlg();
const p=document.createElement('div');p.style.cssText='white-space:pre-line;line-height:1.45;margin-bottom:10px;font-size:15px';p.textContent=String(text);
const inp=document.createElement('input');inp.type=o.type||'text';inp.value=def==null?'':String(def);inp.style.cssText='width:100%;box-sizing:border-box;padding:9px;border:1px solid #888;border-radius:6px;background:transparent;color:inherit;font:inherit;margin-bottom:14px';
if(o.placeholder)inp.placeholder=o.placeholder;if(o.inputmode)inp.inputMode=o.inputmode;inp.autocomplete=o.type==='password'?'new-password':'off';inp.spellcheck=false;
const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap';
const no=document.createElement('button');no.type='button';no.textContent=o.cancel||'Отмена';
const yes=document.createElement('button');yes.type='button';yes.textContent=o.ok||'OK';__askBtns(no,yes);
let done=false;function fin(v){if(done)return;done=true;try{d.close();}catch(e){}d.remove();try{if(prev&&prev.focus&&document.contains(prev))prev.focus();}catch(e){}resolve(v);}
no.onclick=function(){fin(null);};yes.onclick=function(){fin(inp.value);};
d.addEventListener('cancel',function(e){e.preventDefault();fin(null);});
d.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'&&e.target===inp){e.preventDefault();fin(inp.value);}});
row.append(yes,no);d.append(p,inp,row);document.body.appendChild(d);
try{d.showModal();}catch(e){d.setAttribute('open','');}
inp.focus();try{inp.select();}catch(e){}
});}
function askInfo(text,o){o=o||{};
return new Promise(function(resolve){
const prev=document.activeElement,d=__mkAskDlg();
const p=document.createElement('div');p.style.cssText='white-space:pre-line;line-height:1.45;margin-bottom:16px;font-size:15px';p.textContent=String(text);
const row=document.createElement('div');row.style.cssText='display:flex;justify-content:flex-end';
const yes=document.createElement('button');yes.type='button';yes.textContent=o.ok||'OK';__askBtns(yes,yes);
let done=false;function fin(){if(done)return;done=true;try{d.close();}catch(e){}d.remove();try{if(prev&&prev.focus&&document.contains(prev))prev.focus();}catch(e){}resolve();}
yes.onclick=fin;d.addEventListener('cancel',function(e){e.preventDefault();fin();});d.addEventListener('keydown',function(e){e.stopPropagation();});
row.append(yes);d.append(p,row);document.body.appendChild(d);
try{d.showModal();}catch(e){d.setAttribute('open','');}
yes.focus();
});}
