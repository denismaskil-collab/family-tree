/* ===== v4.7.2: меню «Настройки» по группам ===== */
(function(){const M=document.getElementById('setMenu');if(!M)return;const G=id=>document.getElementById(id);
const grp=t=>{const d=document.createElement('div');d.className='mgrp';d.textContent=t;return d;};
const sep=()=>{const d=document.createElement('div');d.className='msep';return d;};
const plan=[['Вид',['bTheme','bLines','bMini','bColors27']],['Данные',['bTrees','bFields']],['Копии и защита',['bAuto','bFlock27','bDevName27','bLock27']]];
const used=new Set(['bErrLog','bHelp','bAbout']);const list=[];
plan.forEach(([t,ids],k)=>{const els=ids.map(G).filter(Boolean);if(!els.length)return;if(k&&list.length)list.push(sep());list.push(grp(t),...els);ids.forEach(i=>used.add(i));});
const rest=[...M.querySelectorAll('button')].filter(b=>!used.has(b.id));if(rest.length){list.push(sep(),...rest);}
const el=G('bErrLog');if(el)el.style.display='none';
list.push(sep(),...['bHelp','bAbout'].map(G).filter(Boolean));if(el)list.push(el);
M.replaceChildren(...list);
const lines=G('bLines');const lbl=()=>{if(lines&&lines.lastChild)lines.lastChild.textContent='Линии: '+(curved?'плавные':'прямые');};
if(lines){lines.addEventListener('click',()=>setTimeout(lbl,0));lbl();}
const ab=G('adlg');if(ab&&el&&!G('aErr')){const b=document.createElement('button');b.type='button';b.id='aErr';b.style.cssText='padding:6px 12px;border:1px solid #8886;border-radius:5px;background:none;color:inherit;cursor:pointer;margin-top:8px;display:block';
const sync=()=>{b.textContent=el.lastChild.textContent;};sync();b.onclick=()=>{ab.close();el.click();};
const u=G('aUpd');if(u&&u.parentNode)u.parentNode.after(b);G('bAbout').addEventListener('click',()=>setTimeout(sync,0));}
})();
