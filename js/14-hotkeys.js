

/* ===== v2.4: горячие клавиши ===== */
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;if(document.querySelector('dialog[open]')||$('#bkOv').style.display==='flex')return;
if(e.key==='+'||e.key==='='){zoomAt(cv.clientWidth/2,cv.clientHeight/2,1.25);e.preventDefault();}
else if(e.key==='-'||e.key==='_'){zoomAt(cv.clientWidth/2,cv.clientHeight/2,.8);e.preventDefault();}
else if(e.key==='0'){fit();e.preventDefault();}
else if(e.key==='/'){$('#q').focus();$('#q').select();e.preventDefault();}});
