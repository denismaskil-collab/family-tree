

/* ===== v2.6.2: статус записи в заголовке окна ===== */
const BASE_TITLE=document.title;
const _lk=document.querySelector('link[rel~=icon]'),_svg0=_lk?decodeURIComponent(_lk.href.replace('data:image/svg+xml,','')):'';
const _ub=updBk;updBk=function(m){_ub(m);let s=($('#bk').textContent||'').trim(),c='';const f=s.charAt(0);
if(f==='✓'){c='#2e9e5b';s='🟢'+s.slice(1);}else if(f==='⚠'){c='#e08a00';s='🟠'+s.slice(1);}else if(f==='●'){c='#d9342b';s='🔴'+s.slice(1);}
document.title=BASE_TITLE+(s?' — '+s:'');
if(_lk&&_svg0){const d=c?"<circle cx='48' cy='48' r='14' fill='"+c+"' stroke='white' stroke-width='3'/>":'';_lk.href='data:image/svg+xml,'+encodeURIComponent(_svg0.replace('</svg>',d+'</svg>'));}};
updBk();
