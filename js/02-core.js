
const $=s=>document.querySelector(s);
const FIELDS=['last','first','middle','maiden','birth','death','place','deathPlace','burial','birthSrc','deathSrc','sources'];
const CW=190,CH=100,GX=40,GY=90;
let db,people=new Map(),rels=[],view={s:1,x:80,y:80},sel=null,dpr=1;
let msel=new Set(),hl=null,rev=0,lastWrite=0,lastSnapRev=-1;
function pushUndo(){if(window.UNDO)UNDO.push();}
function undoBurst(){if(Date.now()-lastWrite>600)pushUndo();}
function wrote(){rev++;lastWrite=Date.now();if(window.autoSaveSchedule)autoSaveSchedule();}
function hlA(a,b,o){if(o||!hl)return 1;return(hl.set.has(a)&&(b==null||hl.set.has(b)))?1:hlDim();}
const cv=$('#cv');let ctx=cv.getContext('2d');let curved=localStorage.getItem('lines')!=='elbow';

function openDB(){return new Promise((res,rej)=>{const r=indexedDB.open(localStorage.getItem('curDb')||'familytree',2);
r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('persons'))d.createObjectStore('persons',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('rels'))d.createObjectStore('rels',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta');};
r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function tx(store,mode,fn){return new Promise((res,rej)=>{const t=db.transaction(store,mode);const s=t.objectStore(store);const out=fn(s);
t.oncomplete=()=>res(out?out.result:undefined);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});}

const fullName=p=>{let n=[p.last,p.first,p.middle].filter(Boolean).join(' ');if(p.maiden)n+=` (${p.maiden})`;return n||'Без имени';};
const parentsOf=id=>rels.filter(r=>r.kind==='parent'&&r.b===id).map(r=>r.a);
const spousesOf=id=>rels.filter(r=>r.kind==='spouse'&&(r.a===id||r.b===id)).map(r=>r.a===id?r.b:r.a);
const blank=o=>Object.assign({last:'',first:'',middle:'',maiden:'',gender:'',birth:'',death:'',place:'',deathPlace:'',burial:'',birthSrc:'',deathSrc:'',sources:'',gallery:[],notes:'',photo:'',x:null,y:null},o||{});

async function savePerson(p){undoBurst();wrote();if(!p.id)delete p.id;const k=await tx('persons','readwrite',s=>p.id?s.put(p):s.add(p));p.id=k;people.set(k,p);updateBadge();return p;}
async function addRel(a,b,kind){undoBurst();wrote();if(a==null||b==null||a===b)return;if(kind==='spouse'&&a>b)[a,b]=[b,a];
if(rels.some(r=>r.a===a&&r.b===b&&r.kind===kind))return;const r={a,b,kind};r.id=await tx('rels','readwrite',s=>s.add(r));rels.push(r);}
async function delRel(r){undoBurst();wrote();await tx('rels','readwrite',s=>s.delete(r.id));rels=rels.filter(x=>x!==r);}
async function deletePerson(id){undoBurst();wrote();for(const r of rels.filter(r=>r.a===id||r.b===id))await delRel(r);await tx('persons','readwrite',s=>s.delete(id));people.delete(id);updateBadge();}

function freeSpot(x,y){let g=0;while([...people.values()].some(p=>p.x!=null&&Math.abs(p.x-x)<CW+10&&Math.abs(p.y-y)<CH)&&g++<500)x+=CW+GX;return[x,y];}

function computeGen(){
const ids=[...people.keys()],adj=new Map(ids.map(i=>[i,[]]));
for(const r of rels){if(!people.has(r.a)||!people.has(r.b))continue;const d=r.kind==='parent'?1:0;adj.get(r.a).push([r.b,d]);adj.get(r.b).push([r.a,-d]);}
const gen=new Map();
for(const st of ids){if(gen.has(st))continue;const comp=[st],q=[st];gen.set(st,0);let ok=true;
while(q.length){const u=q.shift();for(const[v,d]of adj.get(u)){const g=gen.get(u)+d;if(!gen.has(v)){gen.set(v,g);comp.push(v);q.push(v);}else if(gen.get(v)!==g)ok=false;}}
if(!ok){const cs=new Set(comp);comp.forEach(i=>gen.set(i,0));
for(let n=0;n<comp.length+2;n++){let ch=false;for(const r of rels){if(!cs.has(r.a)||!cs.has(r.b))continue;
if(r.kind==='parent'){if(gen.get(r.b)<gen.get(r.a)+1){gen.set(r.b,gen.get(r.a)+1);ch=true;}}
else{const m=Math.max(gen.get(r.a),gen.get(r.b));if(gen.get(r.a)!==m||gen.get(r.b)!==m){gen.set(r.a,m);gen.set(r.b,m);ch=true;}}}if(!ch)break;}}
const mn=Math.min(...comp.map(i=>gen.get(i)));comp.forEach(i=>gen.set(i,gen.get(i)-mn));}
return gen;}
function spouseGroups(ids){const set=new Set(ids),seen=new Set(),units=[];
for(const i of ids){if(seen.has(i))continue;const comp=[i];seen.add(i);
for(let k=0;k<comp.length;k++)for(const s of spousesOf(comp[k]))if(set.has(s)&&!seen.has(s)){seen.add(s);comp.push(s);}
if(comp.length>2){const deg=x=>spousesOf(x).filter(s=>comp.includes(s)).length;const start=comp.slice().sort((a,b)=>deg(a)-deg(b))[0];
const ord=[start],vis=new Set([start]);let cur=start;for(;;){const nx=spousesOf(cur).find(s=>comp.includes(s)&&!vis.has(s));if(!nx)break;vis.add(nx);ord.push(nx);cur=nx;}
comp.forEach(x=>{if(!vis.has(x))ord.push(x);});units.push(ord);}else units.push(comp);}
return units;}
async function autoLayout(onlyNew){
const gen=computeGen(),rows=new Map();
[...people.keys()].sort((a,b)=>a-b).forEach(i=>{const g=gen.get(i);if(!rows.has(g))rows.set(g,[]);rows.get(g).push(i);});
const keys=[...rows.keys()].sort((a,b)=>a-b),units=new Map(keys.map(g=>[g,spouseGroups(rows.get(g))])),pos=new Map();
const UW=n=>n*CW+(n-1)*GX;
keys.forEach(g=>{let x=0;units.get(g).forEach(u=>{u.forEach((id,k)=>pos.set(id,x+k*(CW+GX)));x+=UW(u.length)+GX;});});
const nb=(u,dir)=>{const out=[];for(const id of u){const l=dir<0?parentsOf(id):rels.filter(r=>r.kind==='parent'&&r.a===id).map(r=>r.b);for(const n of l)if(pos.has(n))out.push(pos.get(n)+CW/2);}return out;};
const sweep=(g,dir)=>{const us=units.get(g),cur=u=>pos.get(u[0]);
const want=new Map(us.map(u=>{const n=nb(u,dir);return[u,n.length?n.reduce((a,b)=>a+b)/n.length-UW(u.length)/2:cur(u)];}));
us.sort((a,b)=>want.get(a)-want.get(b)||cur(a)-cur(b));
let edge=-Infinity;for(const u of us){const l=Math.max(want.get(u),edge);u.forEach((id,k)=>pos.set(id,l+k*(CW+GX)));edge=l+UW(u.length)+GX;}};
for(let it=0;it<4;it++){keys.forEach(g=>sweep(g,-1));[...keys].reverse().forEach(g=>sweep(g,1));}
const minx=Math.min(...pos.values());
for(const[id,x]of pos){const p=people.get(id);if(onlyNew&&p.x!=null)continue;p.x=x-minx;p.y=(gen.get(id)-keys[0])*(CH+GY);await savePerson(p);}
draw();}

const ICO_CAL='<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7 2h2v2h6V2h2v2h2a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h2V2zM5 10v9h14v-9H5z"/><rect x="7" y="12" width="3" height="3"/><rect x="12" y="12" width="3" height="3"/></svg>';
const APP_VERSION='7.1.3',APP_DATE='25.12.2026';
const DATEF=['birth','death'];
function dimo(y,m){return[31,(y%4===0&&y%100!==0)||y%400===0?29:28,31,30,31,30,31,31,30,31,30,31][m-1];}
function parseDate(s){s=(s||'').trim();if(!s)return'';let m;const P=n=>String(n).padStart(2,'0'),Y=n=>String(n).padStart(4,'0');
const okd=(y,mo,d)=>y>=1&&y<=9999&&(mo===undefined||(mo>=1&&mo<=12&&(d===undefined||(d>=1&&d<=dimo(y,mo)))));
if(m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/))return okd(+m[1],+m[2],+m[3])?`${m[1]}-${m[2]}-${m[3]}`:null;
if(m=s.match(/^(\d{4})-(\d{2})$/))return okd(+m[1],+m[2])?`${m[1]}-${m[2]}`:null;
if(m=s.match(/^(\d{1,2})[.\/\- ](\d{1,2})[.\/\- ](\d{4})$/))return okd(+m[3],+m[2],+m[1])?`${Y(+m[3])}-${P(+m[2])}-${P(+m[1])}`:null;
if(m=s.match(/^(\d{1,2})[.\/\- ](\d{4})$/))return okd(+m[2],+m[1])?`${Y(+m[2])}-${P(+m[1])}`:null;
if(m=s.match(/^(\d{4})$/))return okd(+m[1])&&+m[1]>0?m[1]:null;
return null;}
function fmtDate(s){s=s||'';let m;if(m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/))return`${m[3]}.${m[2]}.${m[1]}`;if(m=s.match(/^(\d{4})-(\d{2})$/))return`${m[2]}.${m[1]}`;return s;}

/* ===== v4.1: неточные даты, старый стиль, другие имена ===== */
const QW={abt:'около',bef:'до',aft:'после'};
const P2=n=>String(n).padStart(2,'0'),P4=n=>String(n).padStart(4,'0');
function jdnJ(y,m,d){const a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-32083;}
function fromJdnG(n){const a=n+32044,b=Math.floor((4*a+3)/146097),c=a-Math.floor(146097*b/4),d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);return[100*b+d-4800+Math.floor(m/10),m+3-12*Math.floor(m/10),e-Math.floor((153*m+2)/5)+1];}
function julDimo(y,m){return m===2?(y%4===0?29:28):[31,28,31,30,31,30,31,31,30,31,30,31][m-1];}
function julToGreg(iso){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');if(!m)return iso;const g=fromJdnG(jdnJ(+m[1],+m[2],+m[3]));return P4(g[0])+'-'+P2(g[1])+'-'+P2(g[2]);}
const dKey=t=>t+'-00-00'.slice(t.length-4);
const MN3={янв:1,фев:2,мар:3,апр:4,мая:5,май:5,июн:6,июл:7,авг:8,сен:9,окт:10,ноя:11,дек:12};
function monthNum(t){const m=String(t).trim().match(/^(?:(\d{1,2})\s+)?(янв|фев|мар|апр|мая|май|июн|июл|авг|сен|окт|ноя|дек)[а-яё]*\.?\s+(\d{4})(?:\s*г(?:ода|\.)?)?$/i);if(!m)return t;return(m[1]?P2(m[1])+'.':'')+P2(MN3[m[2].toLowerCase()])+'.'+m[3];}
const SEAS={зим:[12,2],вес:[3,5],лет:[6,8],осе:[9,11]};
function specialDate(s){let m;s=String(s).trim();
if(m=s.match(/^(зим|вес|лет|осе)[а-яё]*\s+(\d{4})(?:\s*[\/\-–]\s*(\d{2}|\d{4}))?(?:\s*г(?:ода|\.)?)?$/i)){const k=m[1].toLowerCase(),y=+m[2],[a,b]=SEAS[k];let y1=y,y2=y,lab;
if(k==='зим'){if(m[3]){const z=m[3].length===2?Math.floor(y/100)*100+(+m[3]):+m[3];if(z!==y+1)return null;y2=z;lab='зима '+y+'/'+String(z).slice(2);}else{y1=y-1;lab='зима '+y;}}
else{if(m[3])return null;lab={вес:'весна',лет:'лето',осе:'осень'}[k]+' '+y;}
if(y1<1||y2>9999)return null;return{d:P4(y1)+'-'+P2(a),q:'bet',d2:P4(y2)+'-'+P2(b),t:lab,j:'',j2:''};}
if(m=s.match(/^(?:(начало|середина|конец)\s+)?(\d{3})0\s*-?\s*[ех](?:\s+годов|\s+годы)?$/i)){const y0=(+m[2])*10,pre=(m[1]||'').toLowerCase(),[a,b]=!pre?[0,9]:pre==='начало'?[0,3]:pre==='середина'?[4,6]:[7,9];if(y0<1)return null;return{d:P4(y0+a),q:'bet',d2:P4(y0+b),t:(pre?pre+' '+y0+'-х':y0+'-е'),j:'',j2:''};}
return undefined;}
const MR='(?:янв|фев|мар|апр|мая|май|июн|июл|авг|сен|окт|ноя|дек)[а-яё]*\\.?',YR='(\\d{4})(?:\\s*г(?:ода|\\.)?)?$';
function expandShared(s){let m;
if(m=s.match(new RegExp('^(?:с\\s+)?('+MR+')\\s*(?:[–—-]|,|и|по)\\s*('+MR+')\\s+'+YR,'i')))return m[1]+' '+m[3]+' – '+m[2]+' '+m[3];
if(m=s.match(new RegExp('^(\\d{1,2})\\s*[–—-]\\s*(\\d{1,2})\\s+('+MR+')\\s+'+YR,'i')))return m[1]+' '+m[3]+' '+m[4]+' – '+m[2]+' '+m[3]+' '+m[4];
return s;}
function parseDateX(s,os){s=expandShared(String(s||'').trim());if(!s)return'';{const sp=specialDate(s);if(sp!==undefined)return sp;}
const full=t=>{let m=t.match(/^(\d{1,2})[.\/\- ](\d{1,2})[.\/\- ](\d{4})$/);if(m)return[+m[3],+m[2],+m[1]];m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?[+m[1],+m[2],+m[3]]:null;};
const one=t=>{t=monthNum(String(t||'').trim());if(!t)return null;if(os){const f=full(t);if(f){const y=f[0],mo=f[1],d=f[2];if(!(y>=1&&mo>=1&&mo<=12&&d>=1&&d<=julDimo(y,mo)))return null;const j=P4(y)+'-'+P2(mo)+'-'+P2(d);return{g:julToGreg(j),j};}}const g=parseDate(t);return g===null||g===''?null:{g,j:''};};
let q='',m,a=s,b='';
if(m=s.match(/^(?:около|ок\.?|примерно|приблизительно|прим\.?|~|≈|abt\.?|ca\.?|circa)\s*(.+)$/i)){q='abt';a=m[1];}
else if(m=s.match(/^(?:до|раньше|bef\.?|before)\s*(.+)$/i)){q='bef';a=m[1];}
else if(m=s.match(/^(?:после|позже|aft\.?|after)\s*(.+)$/i)){q='aft';a=m[1];}
else if(m=s.match(/^(?:между|bet\.?|between)\s+(.+?)\s+(?:и|and)\s+(.+)$/i)){q='bet';a=m[1];b=m[2];}
else if(m=s.match(/^с\s+(.+?)\s+по\s+(.+)$/i)){q='bet';a=m[1];b=m[2];}
else if(m=s.match(/^(.+?)\s*[–—]\s*(.+)$/)||s.match(/^(.+?)\s+-\s+(.+)$/)||s.match(/^(\d{4})-(\d{4})$/)){q='bet';a=m[1];b=m[2];}
const x=one(a);if(!x)return null;const r={d:x.g,q:q==='bet'?'':q,d2:'',j:x.j,j2:'',t:''};
if(q==='bet'){const y=one(b);if(!y)return null;if(dKey(y.g)<dKey(x.g))return null;r.q='bet';r.d2=y.g;r.j2=y.j;}
return r;}
function dateInput(p,k){const d=p&&p[k];if(!d)return'';if(p[k+'T'])return p[k+'T'];const q=p[k+'Q'],d2=p[k+'2'],a=fmtDate(p[k+'J']||d),b=d2?fmtDate(p[k+'2J']||d2):'';
if(q==='bet'&&b)return a+' – '+b;if(QW[q])return QW[q]+' '+a;return a;}
function applyDateX(o,k,v,os){const x=parseDateX(v,os);if(x===null)return false;for(const f of['Q','2','J','2J','T'])delete o[k+f];
if(x===''){o[k]='';return true;}o[k]=x.d;if(x.t)o[k+'T']=x.t;if(x.q)o[k+'Q']=x.q;if(x.d2)o[k+'2']=x.d2;if(x.j)o[k+'J']=x.j;if(x.j2)o[k+'2J']=x.j2;return true;}
function fdp(p,k,short){const d=p&&p[k];if(!d)return'';if(p[k+'T'])return p[k+'T'];const q=p[k+'Q'],d2=p[k+'2'];let s=fmtDate(d);
if(q==='bet'&&d2)s=fmtDate(d)+'–'+fmtDate(d2);else if(QW[q])s=(short&&q==='abt'?'ок. ':QW[q]+' ')+s;
if(!short&&p[k+'J'])s+=' (ст. ст. '+fmtDate(p[k+'J'])+')';return s;}
function qtag(p,k){if(p&&p[k+'T'])return' ('+p[k+'T']+')';const q=p&&p[k+'Q'];let s=q==='bet'&&p[k+'2']?'до '+fmtDate(p[k+'2']):(QW[q]||'');if(p&&p[k+'J'])s+=(s?', ':'')+'ст. ст. '+fmtDate(p[k+'J']);return s?' ('+s+')':'';}
const osOn=k=>{const c=document.getElementById(k==='birth'?'xBO':'xDO');return!!(c&&c.checked);};
const ALTT=[['spell','Другое написание'],['former','Прежнее имя'],['translit','Транслитерация'],['nick','Уменьшительное, прозвище']];
const altLabel=t=>(ALTT.find(x=>x[0]===t)||ALTT[0])[1];
const altText=p=>((p&&p.alt)||[]).map(a=>a.n).join(' ');
function toGedX(p,k){const d=p[k];if(!d)return'';const q=p[k+'Q'],d2=p[k+'2'],j=p[k+'J'],j2=p[k+'2J'];const one=(g,jj)=>jj?'@#DJULIAN@ '+toGed(jj):toGed(g);
if(q==='bet'&&d2)return'BET '+one(d,j)+' AND '+one(d2,j2);return({abt:'ABT ',bef:'BEF ',aft:'AFT '}[q]||'')+one(d,j);}
function gedOne(t){let jul=false;t=String(t||'').replace(/@#D([A-Z ]+)@\s*/,(a,c)=>{jul=/JULIAN/.test(c);return'';});const iso=fromGed(t);if(jul&&/^\d{4}-\d{2}-\d{2}$/.test(iso))return{g:julToGreg(iso),j:iso};return{g:iso,j:''};}
function gedFields(k,s){const o={};s=String(s||'').toUpperCase().trim();let q='',m,a=s,b='';
if(m=s.match(/^(?:BET(?:WEEN)?\.?\s+(.+?)\s+AND\s+(.+)|FROM\s+(.+?)\s+TO\s+(.+))$/)){q='bet';a=m[1]||m[3];b=m[2]||m[4];}
else if(m=s.match(/^(?:ABT|ABOUT|CAL|EST)\.?\s+(.+)$/)){q='abt';a=m[1];}else if(m=s.match(/^(?:BEF|BEFORE)\.?\s+(.+)$/)){q='bef';a=m[1];}else if(m=s.match(/^(?:AFT|AFTER)\.?\s+(.+)$/)){q='aft';a=m[1];}
const x=gedOne(a);o[k]=x.g||'';if(!o[k])return o;if(q==='bet'){const y=gedOne(b);if(y.g&&dKey(y.g)>=dKey(x.g)){o[k+'Q']='bet';o[k+'2']=y.g;if(y.j)o[k+'2J']=y.j;}}else if(q)o[k+'Q']=q;if(x.j)o[k+'J']=x.j;return o;}
function isDead(p){return!!(p&&(p.death||p.deathUnk));}
function ageOf(p){const a=(p.deathUnk&&!p.death)?null:ageYears(p.birth,p.death?p.death:null);if(a&&(p.birthQ||p.deathQ))a.approx=true;return a;}
function dBirth(p){return fdp(p,'birth')||(p.birthUnk?'дата неизвестна':'');}
function dDeath(p){return fdp(p,'death')||(p.deathUnk?'дата неизвестна':'');}
function cardDates(p){return[fdp(p,'birth',true)||(p.birthUnk?'?':''),fdp(p,'death',true)||(p.deathUnk?'?':'')].filter(Boolean).join(p.birthQ==='bet'||p.deathQ==='bet'?' — ':' – ');}
const yearsWord=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'год':(a>=2&&a<=4&&(b<12||b>14))?'года':'лет';};
const daysWord=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'день':(a>=2&&a<=4&&(b<12||b>14))?'дня':'дней';};
function ageYears(b,d){const bm=(b||'').match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/);if(!bm)return null;const now=new Date();
const em=d?(d.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/)):[0,String(now.getFullYear()),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')];
if(!em)return null;let n=+em[1]-+bm[1];const full=bm[2]&&bm[3]&&em[2]&&em[3];
if(full&&(+em[2]<+bm[2]||(+em[2]===+bm[2]&&+em[3]<+bm[3])))n--;
if(n<0||(!d&&n>110))return null;return{n,approx:!full};}
function upcoming(mode,days,incl){const now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),out=[];
for(const p of people.values()){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec((mode==='death'?p.death:p.birth)||'');if(!m||(mode==='death'?p.deathQ:p.birthQ))continue;const by=+m[1],mo=+m[2],d=+m[3];
if(mode==='birth'&&!incl){if(isDead(p))continue;if(t0.getFullYear()-by>110)continue;}
const mk=yy=>new Date(yy,mo-1,(mo===2&&d===29&&dimo(yy,2)<29)?28:d);let y=t0.getFullYear(),nx=mk(y);if(nx<t0){y++;nx=mk(y);}
const left=Math.round((nx-t0)/864e5);if(left>days)continue;out.push({p,left,date:nx,n:y-by});}
return out.sort((a,b)=>a.left-b.left);}
const WN={1:'ситцевая',5:'деревянная',10:'розовая',15:'хрустальная',20:'фарфоровая',25:'серебряная',30:'жемчужная',40:'рубиновая',50:'золотая',60:'бриллиантовая'};
function upcomingWed(days,incl){const now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),out=[];
for(const r of rels){if(r.kind!=='spouse'||(r.status||'married')!=='married'||r.end)continue;const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(r.start||'');if(!m)continue;
const a=people.get(r.a),b=people.get(r.b);if(!a||!b||(!incl&&(isDead(a)||isDead(b))))continue;const sy=+m[1],mo=+m[2],d=+m[3];
const mk=yy=>new Date(yy,mo-1,(mo===2&&d===29&&dimo(yy,2)<29)?28:d);let y=t0.getFullYear(),nx=mk(y);if(nx<t0){y++;nx=mk(y);}
const left=Math.round((nx-t0)/864e5),n=y-sy;if(left>days||n<=0)continue;out.push({p:a,names:fullName(a)+' и '+fullName(b),left,date:nx,n});}
return out.sort((a,b)=>a.left-b.left);}
function updateBadge(){const n=upcoming('birth',7,false).length+upcomingWed(7,false).length;$('#toolBadge').textContent=n?' ('+n+')':'';$('#bBday').lastElementChild.textContent='Ближайшие даты'+(n?' ('+n+')':'');}
function showBdays(){const mode=$('#bMode').value,days=+$('#bDays').value,incl=$('#bIncl').checked;$('#bInclW').style.display=mode!=='death'?'block':'none';
const ul=$('#bList');ul.innerHTML='';const list=mode==='wedding'?upcomingWed(days,incl):upcoming(mode,days,incl);
if(!list.length){const li=document.createElement('li');li.style.cursor='default';li.textContent='В выбранный период ничего нет';ul.appendChild(li);}
for(const e of list){const li=document.createElement('li');const w=document.createElement('span');w.className='w';w.textContent=e.left===0?'Сегодня!':e.left===1?'Завтра':`через ${e.left} ${daysWord(e.left)}`;
const nm=document.createElement('span');nm.textContent=e.names||fullName(e.p);
const d=document.createElement('span');d.className='d';d.textContent=e.date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',weekday:'short'})+' — '+(mode==='wedding'?e.n+' '+yearsWord(e.n)+' свадьбы'+(WN[e.n]?' ('+WN[e.n]+')':''):mode==='birth'?(isDead(e.p)?'было бы ':'исполнится ')+e.n+' '+yearsWord(e.n):e.n+' '+yearsWord(e.n)+' со дня смерти');
li.append(w,nm,d);li.onclick=()=>{$('#bdlg').close();centerOn(e.p.id);};ul.appendChild(li);}
const nf=mode==='wedding'?rels.filter(r=>r.kind==='spouse'&&(r.status||'married')==='married'&&!r.end&&r.start&&!/^\d{4}-\d{2}-\d{2}$/.test(r.start)).length:[...people.values()].filter(p=>{const s=mode==='death'?p.death:p.birth;return s&&!/^\d{4}-\d{2}-\d{2}$/.test(s);}).length;
$('#bNote').textContent=nf?`Не учтены: ${nf} ${mode==='wedding'?'пар':'чел.'} с неполной датой (нет дня или месяца)`:'';}
$('#bSet').onclick=e=>{e.stopPropagation();$('#setMenu').classList.toggle('open');};
$('#setMenu').addEventListener('click',()=>setTimeout(()=>$('#setMenu').classList.remove('open'),0));
document.addEventListener('click',e=>{if(!e.target.closest('#setWrap'))$('#setMenu').classList.remove('open');});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#setMenu').classList.remove('open');});
$('#bBday').onclick=()=>{showBdays();$('#bdlg').showModal();};['bMode','bDays','bIncl'].forEach(i=>$('#'+i).onchange=showBdays);

const SLABEL={married:'в браке',divorced:'разведены',partner:'партнёры'};
function spouseRel(a,b){return rels.find(r=>r.kind==='spouse'&&((r.a===a&&r.b===b)||(r.a===b&&r.b===a)));}
function spouseSuffix(r){if(!r)return'';const d=[r.start&&'с '+fmtDate(r.start),r.end&&'по '+fmtDate(r.end)].filter(Boolean).join(' ');return' — '+SLABEL[r.status||'married']+(d?' ('+d+')':'');}
function editSpouseRel(r){return new Promise(res=>{const d=$('#sdlg');$('#sStatus').value=r.status||'married';$('#sStart').value=fmtDate(r.start);$('#sEnd').value=fmtDate(r.end);$('#sSrc').value=r.src||'';
const chkS=()=>[['start','#sStart'],['end','#sEnd']].every(([k,id])=>{const v=$(id).value.trim();return parseDate(v)!==null||v===fmtDate(r[k]);});d.querySelector('button[value=ok]').onclick=e=>{if(!chkS()){e.preventDefault();$('#sErr').textContent='Неверная дата. Формат: ДД.ММ.ГГГГ, ММ.ГГГГ или ГГГГ';}else $('#sErr').textContent='';};$('#sErr').textContent='';
d.returnValue='';d.onclose=async()=>{if(d.returnValue==='ok'){r.status=$('#sStatus').value;{const pa=parseDate($('#sStart').value),pb=parseDate($('#sEnd').value);r.start=pa===null?(r.start||''):pa;r.end=pb===null?(r.end||''):pb;r.src=$('#sSrc').value.trim();}await tx('rels','readwrite',s=>s.put(r));}res();};d.showModal();});}
function pickParent(pid,sps){return new Promise(res=>{const s=$('#pSel');s.innerHTML='';const o0=document.createElement('option');o0.value='';o0.textContent='— не указывать —';s.appendChild(o0);
for(const id of sps){const o=document.createElement('option');o.value=id;o.textContent=fullName(people.get(id))+spouseSuffix(spouseRel(pid,id));s.appendChild(o);}
const def=sps.find(id=>(spouseRel(pid,id).status||'married')!=='divorced');s.value=def!=null?def:sps[0];
const d=$('#pdlg');d.returnValue='';d.onclose=()=>res(d.returnValue==='ok'&&s.value?+s.value:null);d.showModal();});}

function fit(){const ps=[...people.values()].filter(p=>p.x!=null);if(!ps.length)return;
const W=cv.clientWidth,H=cv.clientHeight;const minx=Math.min(...ps.map(p=>p.x)),maxx=Math.max(...ps.map(p=>p.x))+CW,miny=Math.min(...ps.map(p=>p.y)),maxy=Math.max(...ps.map(p=>p.y))+CH;
view.s=Math.max(.08,Math.min(1,(W-80)/(maxx-minx),(H-80)/(maxy-miny)));view.x=40-minx*view.s;view.y=40-miny*view.s;draw();}

const imgs=new Map();
function mkThumb(im){const k=Math.min(1,288/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.naturalWidth=c.width;c.naturalHeight=c.height;c.complete=true;c.__thumb=true;return c;}
function getImg(p){if(!p.photo)return null;const k=p.id+':'+p.photo.length;if(!imgs.has(k)){const im=new Image();im.onload=()=>{imgs.set(k,window.__fullImg?im:mkThumb(im));draw();};im.src=p.photo;imgs.set(k,im);}const im=imgs.get(k);return im.complete&&im.naturalWidth?im:null;}
function wrapHard(t,maxW){const out=[];let line='';
for(const w of t.split(/\s+/).filter(Boolean)){
if(ctx.measureText(w).width>maxW){if(line){out.push(line);line='';}let ch='';for(const c of w){if(ch&&ctx.measureText(ch+c).width>maxW){out.push(ch);ch=c;}else ch+=c;}line=ch;continue;}
const tt=line?line+' '+w:w;if(line&&ctx.measureText(tt).width>maxW){out.push(line);line=w;}else line=tt;}
if(line)out.push(line);return out;}
function fitName(name,maxW,maxH){let res;
for(const fs of[13,12,11,10,9]){ctx.font=`bold ${fs}px Segoe UI,Arial`;const lh=fs+3,max=Math.max(1,Math.floor(maxH/lh)),lines=wrapHard(name,maxW);
res={lines,lh,fs};if(lines.length<=max)return res;
if(fs===9){const L=lines.slice(0,max);let last=L[max-1];while(last.length>1&&ctx.measureText(last+'…').width>maxW)last=last.slice(0,-1);L[max-1]=last+'…';res.lines=L;}}
return res;}
function resize(){cv.style.height=(innerHeight-$('#bar').offsetHeight)+'px';dpr=window.devicePixelRatio||1;cv.width=cv.clientWidth*dpr;cv.height=cv.clientHeight*dpr;draw();}
function draw(o){
const W=o?o.W:cv.clientWidth,H=o?o.H:cv.clientHeight;ctx.setTransform(o?1:dpr,0,0,o?1:dpr,0,0);ctx.clearRect(0,0,W,H);if(o){ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);}
ctx.translate(view.x,view.y);ctx.scale(view.s,view.s);
const P=people;const HS=o?null:(window.__hidden?__hidden():null);
for(const r of rels){if(r.kind!=='spouse')continue;if(HS&&(HS.has(r.a)||HS.has(r.b)))continue;const a=P.get(r.a),b=P.get(r.b);if(!a||!b||a.x==null||b.x==null)continue;if(o&&o.only&&!(o.only.has(r.a)&&o.only.has(r.b)))continue;ctx.globalAlpha=hlA(r.a,r.b,o);
const[l,rr]=a.x<b.x?[a,b]:[b,a];const x1=l.x+CW,y1=l.y+CH/2,x2=rr.x,y2=rr.y+CH/2,dx=Math.max(30,Math.abs(x2-x1)/2);const st=r.status||'married';ctx.strokeStyle=st==='divorced'?T.div:T.sp;ctx.lineWidth=2;ctx.setLineDash(st==='divorced'?[8,6]:[]);
for(const d of(st==='partner'?[0]:[-2.5,2.5])){ctx.beginPath();ctx.moveTo(x1,y1+d);if(curved&&y1!==y2)ctx.bezierCurveTo(x1+dx,y1+d,x2-dx,y2+d,x2,y2+d);else ctx.lineTo(x2,y2+d);ctx.stroke();}ctx.setLineDash([]);ctx.globalAlpha=1;}
ctx.strokeStyle=T.line;ctx.lineWidth=2;ctx.lineJoin='round';ctx.lineCap='round';
for(const c of P.values()){if(c.x==null||(o&&o.only&&!o.only.has(c.id)))continue;if(HS&&HS.has(c.id))continue;let ps=parentsOf(c.id).map(i=>P.get(i)).filter(p=>p&&p.x!=null&&!(o&&o.only&&!o.only.has(p.id))&&!(HS&&HS.has(p.id)));const used=new Set();ctx.globalAlpha=(o||!hl)?1:(hl.set.has(c.id)&&ps.every(a=>hl.set.has(a.id))?1:hlDim());
const link=(sx,sy)=>{const tx=c.x+CW/2,ty=c.y,m=(sy+ty)/2;ctx.beginPath();ctx.moveTo(sx,sy);if(curved)ctx.bezierCurveTo(sx,m,tx,m,tx,ty);else{ctx.lineTo(sx,m);ctx.lineTo(tx,m);ctx.lineTo(tx,ty);}ctx.stroke();};
outer:for(const a of ps)for(const b of ps){if(a.id<b.id&&spousesOf(a.id).includes(b.id)&&a.y===b.y){link((a.x+b.x)/2+CW/2,a.y+CH/2);used.add(a.id);used.add(b.id);break outer;}}
for(const a of ps)if(!used.has(a.id))link(a.x+CW/2,a.y+CH);ctx.globalAlpha=1;}
const vx0=-view.x/view.s,vy0=-view.y/view.s,vx1=vx0+W/view.s,vy1=vy0+H/view.s;
for(const p of P.values()){if(p.x==null||p.x>vx1||p.y>vy1||p.x+CW<vx0||p.y+CH<vy0)continue;if(o&&o.only&&!o.only.has(p.id))continue;if(HS&&HS.has(p.id))continue;ctx.globalAlpha=hlA(p.id,null,o);
ctx.fillStyle={'М':T.m,'Ж':T.f}[p.gender]||T.n;const inG=!o&&msel.has(p.id);ctx.strokeStyle=p.id===sel?T.sel:(inG?'#2a7fff':T.edge);ctx.lineWidth=(p.id===sel||inG)?3:1;
ctx.beginPath();ctx.roundRect(p.x,p.y,CW,CH,8);ctx.fill();ctx.stroke();
if(window.cardColor){const cc=cardColor(p);if(cc){ctx.save();ctx.beginPath();ctx.roundRect(p.x,p.y,CW,CH,8);ctx.clip();ctx.fillStyle=cc;ctx.fillRect(p.x,p.y,8,CH);ctx.restore();}}
let tx=p.x+10;const im=getImg(p);
if(im){const s=80,r=Math.min(im.naturalWidth,im.naturalHeight);ctx.drawImage(im,(im.naturalWidth-r)/2,(im.naturalHeight-r)/2,r,r,p.x+8,p.y+10,s,s);tx=p.x+96;}
if(view.s>.22){ctx.save();ctx.beginPath();ctx.rect(p.x+2,p.y+2,CW-4,CH-4);ctx.clip();ctx.fillStyle=T.text;ctx.textBaseline='top';
const maxW=p.x+CW-6-tx,dt=cardDates(p);
const fit=fitName(fullName(p),maxW,CH-16-(dt?18:0));ctx.font=`bold ${fit.fs}px Segoe UI,Arial`;fit.lines.forEach((l,i)=>ctx.fillText(l,tx,p.y+8+i*fit.lh));
if(dt){let fs=12;ctx.font=`${fs}px Segoe UI,Arial`;while(fs>8&&ctx.measureText(dt).width>maxW){fs--;ctx.font=`${fs}px Segoe UI,Arial`;}ctx.fillStyle=T.sub;ctx.fillText(dt,tx,p.y+CH-20);}
ctx.restore();}
if(window.cardBadge){const bt=cardBadge(p);if(bt){ctx.save();ctx.font='bold 11px Segoe UI,Arial';const bw=ctx.measureText(bt).width+10;ctx.fillStyle='#2f6f62';ctx.beginPath();ctx.roundRect(p.x+4,p.y-9,bw,17,8);ctx.fill();ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.fillText(bt,p.x+9,p.y);ctx.restore();}}
if(!o&&window.collBadge)collBadge(p);
if(p.pinned){ctx.save();ctx.fillStyle='#8a6d3b';ctx.beginPath();ctx.arc(p.x+CW-10,p.y+10,4,0,6.3);ctx.fill();ctx.restore();}
ctx.globalAlpha=1;}
if(!o)$('#st').innerHTML=`${window.treeName?String(treeName).replace(/[&<>]/g,'')+' | ':''}Людей: ${P.size}<span class="stl"> | Связей: ${rels.length}</span> | ${Math.round(view.s*100)}%`;
if(!o){updateAct();if(window.drawMini)drawMini();}}

function toWorld(x,y){return[(x-view.x)/view.s,(y-view.y)/view.s];}
function hit(sx,sy){const[x,y]=toWorld(sx,sy);const ps=[...people.values()].reverse();const HH=window.__hidden?__hidden():null;return ps.find(p=>p.x!=null&&!(HH&&HH.has(p.id))&&x>=p.x&&x<=p.x+CW&&y>=p.y&&y<=p.y+CH)||null;}
let drag=null,moved=false;
cv.addEventListener('dblclick',e=>{const p=hit(e.offsetX,e.offsetY);if(p)editPerson(p.id);});
function zoomAt(x,y,f){const ns=Math.max(.08,Math.min(3,view.s*f));f=ns/view.s;view.x=x-(x-view.x)*f;view.y=y-(y-view.y)*f;view.s=ns;draw();}
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.offsetX,e.offsetY,e.deltaY<0?1.1:1/1.1);},{passive:false});
$('#bZi').onclick=()=>zoomAt(cv.clientWidth/2,cv.clientHeight/2,1.25);
$('#bZo').onclick=()=>zoomAt(cv.clientWidth/2,cv.clientHeight/2,.8);

function updateAct(){renderInfo();const a=$('#act');
if(!sel||!people.has(sel)){a.style.display='none';a.dataset.sel='';return;}
const key=sel+':'+msel.size+':'+(hl?hl.mode+hl.root:'')+':'+(window.__collKey?__collKey(sel):'')+':'+(localStorage.getItem('actPins')||'');
if(a.dataset.sel===key){a.style.display='flex';return;}a.dataset.sel=key;a.style.display='flex';a.innerHTML='';
const mk=(t,fn,cls)=>{const b=document.createElement('button');b.textContent=t;b.title=ACT_TIPS[t]||'';b.onclick=fn;if(cls)b.className=cls;a.appendChild(b);return b;};
if(msel.size>1){const l=document.createElement('span');l.textContent='Выбрано: '+msel.size;l.style.cssText='align-self:center;margin:0 6px';a.appendChild(l);
if(msel.size===2)mk('Родство между ними…',()=>openPair([...msel]));mk('В новое древо…',()=>extractBranch(new Set(msel),'Выбранные'));mk('Сбросить выбор',()=>{msel.clear();draw();});
mk('Удалить выбранных',async()=>{if(await askBox('Удалить выбранных ('+msel.size+') и все их связи?',{ok:'Удалить',danger:true})){for(const id of [...msel])await deletePerson(id);msel.clear();sel=null;draw();}},'del');return;}
const ACTK='actPins';
const readActPins=()=>{try{const v=JSON.parse(localStorage.getItem(ACTK)||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}};
const acts=[];
acts.push({id:'link',t:'Связать с существующим…',f:()=>linkExisting(sel)});
acts.push({id:'rel',t:'Кем приходится…',f:()=>openRel(sel)});
acts.push({id:'anc',t:'Предки',f:()=>setHl('anc',sel)});
acts.push({id:'desc',t:'Потомки',f:()=>setHl('desc',sel)});
acts.push({id:'blood',t:'Кровные',f:()=>setBlood(sel)});
if(window.collBtns)collBtns((t,f)=>acts.push({id:/ветк/.test(t)?'col':'focus',t,f}),sel);
acts.push({id:'del',t:'Удалить',cls:'del',f:async()=>{if(await askBox('Удалить «'+fullName(people.get(sel))+'» и все его связи?',{ok:'Удалить',danger:true})){await deletePerson(sel);sel=null;a.dataset.sel='';draw();}}});
const pins=readActPins();
mk('Редактировать',()=>editPerson(sel));mk('+ Родитель',()=>addRelNew(sel,'parent'));mk('+ Ребёнок',()=>addRelNew(sel,'child'));
mk('+ Супруг(а)',()=>addRelNew(sel,'spouse'));mk('+ Брат/сестра',()=>addRelNew(sel,'sibling'));
for(const x of acts)if(pins.includes(x.id))mk(x.t,x.f,x.cls);
if(hl)mk('Снять подсветку',()=>clearHl());
const more=mk('Ещё ▾',e=>{e.stopPropagation();openActMore(more,acts);},'more');more.title='Остальные действия с карточкой. Булавка рядом с пунктом выносит его на панель';}
const ACT_PIN='<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M15 3l6 6-1.6.9-3.2 3.2.4 4.5-1.6 1.6-3.7-3.7-5.4 5.4-1.2-1.2 5.4-5.4L6.4 10.6 8 9l4.5.4 3.2-3.2L15 3z"/></svg>';
function closeActMore(){const m=document.getElementById('actMore');if(m)m.remove();}
function openActMore(btn,acts){closeActMore();const m=document.createElement('div');m.id='actMore';
const save=v=>{try{localStorage.setItem('actPins',JSON.stringify(v));}catch(e){}};
const cur=()=>{try{const v=JSON.parse(localStorage.getItem('actPins')||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}};
const refresh=()=>{const a=$('#act');a.dataset.sel='';updateAct();fill();place();};
const fill=()=>{const pins=cur();m.innerHTML='';
for(const x of acts){const row=document.createElement('div');row.className='ai'+(x.cls?' '+x.cls:'');
const b=document.createElement('button');b.type='button';b.textContent=x.t;b.title=ACT_TIPS[x.t]||ACT_TIPS[x.t.replace('…','')]||'';b.onclick=()=>{closeActMore();x.f();};
const p=document.createElement('span');const on=pins.includes(x.id);p.className='apin'+(on?' on':'');p.innerHTML=ACT_PIN;p.setAttribute('role','button');p.title=on?'Открепить от панели':'Закрепить на панели';
p.onclick=e=>{e.stopPropagation();const v=cur(),k=v.indexOf(x.id);if(k>=0)v.splice(k,1);else v.push(x.id);save(v);refresh();};
row.append(b,p);m.appendChild(row);}
const sep=document.createElement('div');sep.className='asep';m.appendChild(sep);
const r=document.createElement('button');r.type='button';r.className='areset';r.textContent='Сбросить панель';r.disabled=!pins.length;r.title='Открепить все пункты: на панели останутся «Редактировать» и «+»';
r.onclick=()=>{save([]);refresh();};m.appendChild(r);};
const place=()=>{const q=btn.isConnected?btn:document.querySelector('#act .more');if(!q)return;const rc=q.getBoundingClientRect();m.style.visibility='hidden';document.body.appendChild(m);
const w=m.offsetWidth,h=m.offsetHeight;let x=Math.max(4,Math.min(rc.left,innerWidth-w-4));let y=rc.top-h-6;if(y<4)y=Math.min(rc.bottom+6,innerHeight-h-4);m.style.left=x+'px';m.style.top=Math.max(4,y)+'px';m.style.visibility='';};
fill();document.body.appendChild(m);place();
const off=ev=>{if(!m.isConnected){document.removeEventListener('mousedown',off,true);document.removeEventListener('keydown',key,true);return;}if(!m.contains(ev.target)){closeActMore();}};
const key=ev=>{if(ev.key==='Escape'){ev.stopPropagation();closeActMore();}};
setTimeout(()=>{document.addEventListener('mousedown',off,true);document.addEventListener('keydown',key,true);},0);}


function resizeImage(file,m0){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const m=m0||600,k=Math.min(1,m/Math.max(im.width,im.height));
const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.85));};im.onerror=rej;im.src=fr.result;};fr.onerror=rej;fr.readAsDataURL(file);});}

function openEditor(data,pid){return new Promise(resolve=>{
const dlg=$('#dlg'),f=$('#f');let photo=data.photo||'';
FIELDS.forEach(k=>f.elements[k].value=DATEF.includes(k)?dateInput(data,k):(data[k]||''));f.elements.gender.value=data.gender||'';$('#xBU').checked=!!data.birthUnk&&!data.birth;$('#xDU').checked=!!data.deathUnk&&!data.death;$('#xBO').checked=!!(data.birthJ||data.birth2J);$('#xDO').checked=!!(data.deathJ||data.death2J);
const sync=()=>{const on=!!($('#xDU').checked||f.elements.death.value.trim()||f.elements.deathPlace.value.trim()||f.elements.burial.value.trim()||f.elements.deathSrc.value.trim());$('#rDP').style.display=on?'grid':'none';$('#rBur').style.display=on?'grid':'none';$('#rDS').style.display=on?'grid':'none';};sync();const err=$('#dErr');err.textContent='';
const chk=()=>{const bad=[];for(const k of DATEF){const el=f.elements[k],v=el.value.trim(),b=parseDateX(v,osOn(k))===null&&v!==dateInput(data,k);el.style.borderColor=b?'#d33':'';if(b)bad.push(k);}err.textContent=bad.length?'Неверная дата. Примеры: 05.04.1890, 04.1890, 1890, около 1890, до 1915, 1920–1925. Со старым стилем нужна полная дата.':'';return!bad.length;};
const ph=$('#ph');const showPh=()=>{ph.style.backgroundImage=photo?`url(${photo})`:'';ph.textContent=photo?'':'нет фото';};showPh();
if(window.galleryBind)galleryBind(data,{setPhoto:v=>{photo=v;showPh();}});
f.elements.death.oninput=()=>{sync();chk();};f.elements.birth.oninput=chk;$('#xBO').onchange=chk;$('#xDO').onchange=chk;chk();
const unkSync=()=>{for(const[c,k]of[[$('#xBU'),'birth'],[$('#xDU'),'death']]){const el=f.elements[k];if(c.checked)el.value='';el.disabled=c.checked;const cb=f.querySelector('.cal[data-for="'+k+'"]');if(cb)cb.disabled=c.checked;}sync();chk();};
$('#xBU').onchange=unkSync;$('#xDU').onchange=unkSync;unkSync();
f.querySelector('button[value=ok]').onclick=e=>{if(!chk())e.preventDefault();};
f.querySelectorAll('.cal').forEach(b=>b.onclick=()=>{const k=b.dataset.for,dp=$('#dp'),pd=parseDate(f.elements[k].value);dp.value=/^\d{4}-\d{2}-\d{2}$/.test(pd||'')?pd:'';
dp.onchange=()=>{if(dp.value){f.elements[k].value=fmtDate(dp.value);f.elements[k].dispatchEvent(new Event('input'));}};try{dp.showPicker();}catch(_){dp.focus();}});f.elements.notes.value=data.notes||'';
$('#pPick').onclick=()=>$('#pFile').click();
$('#pFile').onchange=async e=>{const fl=e.target.files[0];if(fl){photo=await resizeImage(fl);showPh();}e.target.value='';};
$('#pClr').onclick=()=>{photo='';showPh();};
const rb=$('#relBox'),rl=$('#rl');rb.style.display=pid?'block':'none';
const renderRels=()=>{rl.innerHTML='';if(!pid)return;for(const r of rels.filter(r=>r.a===pid||r.b===pid)){const o=people.get(r.a===pid?r.b:r.a);if(!o)continue;
const t=r.kind==='spouse'?'супруг(а): ':(r.b===pid?'родитель: ':'ребёнок: ');const li=document.createElement('li');const sp=document.createElement('span');sp.textContent=t+fullName(o)+(r.kind==='spouse'?spouseSuffix(r):'');
const bx=document.createElement('span');
if(r.kind==='spouse'){const e=document.createElement('button');e.type='button';e.textContent='✎';e.title='Статус, даты и источник союза (брак, развод)';e.style.color='#2a6f97';e.onclick=async()=>{await editSpouseRel(r);renderRels();draw();};bx.appendChild(e);}
const b=document.createElement('button');b.type='button';b.textContent='✕';b.title='Удалить связь';b.onclick=async()=>{if(await askBox('Удалить эту связь?',{ok:'Удалить',danger:true})){await delRel(r);renderRels();draw();}};bx.appendChild(b);li.append(sp,bx);rl.appendChild(li);}};
renderRels();
dlg.returnValue='';dlg.onclose=()=>{if(dlg.returnValue!=='ok')return resolve(null);const o={...data,photo};if(window.galleryGet)o.gallery=galleryGet();FIELDS.forEach(k=>{const v=f.elements[k].value.trim();if(DATEF.includes(k)){applyDateX(o,k,v,osOn(k));}else o[k]=v;});o.gender=f.elements.gender.value;o.notes=f.elements.notes.value.trim();o.birthUnk=$('#xBU').checked&&!o.birth;o.deathUnk=$('#xDU').checked&&!o.death;if(!o.birthUnk)delete o.birthUnk;if(!o.deathUnk)delete o.deathUnk;resolve(o);};
dlg.showModal();});}

async function editPerson(id){const r=await openEditor(people.get(id),id);if(r)await savePerson(r);draw();}
async function addRoot(){const r=await openEditor(blank(),null);if(!r)return;const[x,y]=freeSpot(-view.x/view.s+100,-view.y/view.s+100);r.x=x;r.y=y;await savePerson(r);sel=r.id;$('#act').dataset.sel='';draw();}
async function addRelNew(pid,kind){const me=people.get(pid);const pre={};
if(kind==='child'){if(me.gender!=='Ж')pre.last=me.last;{const fa=me.gender==='М'?me:(spousesOf(pid).length===1?people.get(spousesOf(pid)[0]):null);if(fa&&fa.gender!=='Ж'){pre._ff=fa.first||'';pre._fl=fa.last||'';if(!pre.last)pre.last=fa.last||'';}}}else if(kind==='sibling'){pre.last=me.last;pre.middle=me.middle;}else if(kind==='parent')pre.last=me.last;
const r=await openEditor(blank(pre),null);if(!r)return;
let other=null;if(kind==='child'){const sps=spousesOf(pid);if(sps.length===1)other=sps[0];else if(sps.length>1)other=await pickParent(pid,sps);}
const dy=kind==='parent'?-(CH+GY):kind==='child'?CH+GY:0,dx=(kind==='spouse'||kind==='sibling')?CW+GX:0;
[r.x,r.y]=freeSpot(me.x+dx,me.y+dy);await savePerson(r);
if(kind==='parent')await addRel(r.id,pid,'parent');
else if(kind==='child'){await addRel(pid,r.id,'parent');if(other)await addRel(other,r.id,'parent');}
else if(kind==='spouse')await addRel(pid,r.id,'spouse');
else for(const par of parentsOf(pid))await addRel(par,r.id,'parent');
draw();}
function linkExisting(pid){const sel_=$('#lWho');sel_.innerHTML='';
[...people.values()].filter(p=>p.id!==pid).sort((a,b)=>fullName(a).localeCompare(fullName(b),'ru')).forEach(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=fullName(p)+' #'+p.id;sel_.appendChild(o);});
if(!sel_.options.length){askInfo('Больше нет людей для связи');return;}
const d=$('#ldlg');d.returnValue='';d.onclose=async()=>{if(d.returnValue!=='ok')return;const o=+sel_.value,k=$('#lKind').value;
if(k==='parent')await addRel(o,pid,'parent');else if(k==='child')await addRel(pid,o,'parent');else await addRel(pid,o,'spouse');draw();};d.showModal();}

function search(){const q=$('#q').value.trim().toLowerCase();if(!q)return;const p=[...people.values()].find(p=>(fullName(p)+' '+altText(p)).toLowerCase().includes(q));
if(!p){toast('Не найдено',2500);return;}sel=p.id;view.s=1;view.x=cv.clientWidth/2-(p.x+CW/2);view.y=cv.clientHeight/2-(p.y+CH/2);draw();}

function buildData(){return{app:'family-tree',version:1,appVersion:APP_VERSION,people:[...people.values()],rels,dupIgnore:dupU()};}
function exportData(){const data=buildData();
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
const d=new Date().toISOString().slice(0,10);a.download=`family-tree-${d}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);localStorage.setItem('lastExport',d);}
async function importData(file){const text=await file.text();return importJsonText(text,'из файла');}

async function loadAll(){people=new Map((await tx('persons','readonly',s=>s.getAll())).map(p=>[p.id,p]));rels=await tx('rels','readonly',s=>s.getAll());
for(const p of people.values()){let ch=false;for(const k of DATEF){const n=parseDate(p[k]||'');if(n!==null&&n!==(p[k]||'')){p[k]=n;ch=true;}}if(!p.gallery){p.gallery=[];}if(ch)await savePerson(p);}
for(const r of rels){if(r.kind!=='spouse')continue;let ch=false;for(const k of['start','end']){const n=parseDate(r[k]||'');if(n!==null&&n!==(r[k]||'')){r[k]=n;ch=true;}}if(ch)await tx('rels','readwrite',s=>s.put(r));}
imgs.clear();updateBadge();if(window.UNDO)UNDO.reset();draw();}

function toast(t,ms=3500){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',ms);}
async function getDirHandle(forcePick){
let h=forcePick?null:await tx('meta','readonly',s=>s.get('dir'));
if(h){let perm=await h.queryPermission({mode:'readwrite'});if(perm!=='granted')perm=await h.requestPermission({mode:'readwrite'});if(perm==='granted')return h;}
h=await window.showDirectoryPicker({id:'familytree',mode:'readwrite'});
await tx('meta','readwrite',s=>s.put(h,'dir'));return h;}
async function writeVerified(dir,name,data){const size=data.size!==undefined?data.size:data.length;
const fh=await dir.getFileHandle(name,{create:true});const w=await fh.createWritable();await w.write(data);await w.close();
const f=await fh.getFile();if(f.size!==size)throw new Error('файл «'+name+'» записан не полностью');}

function centerOn(id){const p=people.get(id);if(!p)return;sel=id;view.x=cv.clientWidth/2-(p.x+CW/2)*view.s;view.y=cv.clientHeight/2-(p.y+CH/2)*view.s;draw();}
function renderInfo(){
const el=$('#info'),p=sel&&people.get(sel);
if(!p){el.style.display='none';el.dataset.key='';return;}
const names=ids=>[...new Set(ids)].map(i=>people.get(i)).filter(Boolean);
const yrOf=v=>{const m=/^\s*(\d{4})/.exec(v||'');return m?m[1]:'';},lifeYrs=o=>{const b=yrOf(o.birth),d=yrOf(o.death);return b&&d?' ('+b+'–'+d+')':b?' (р. '+b+')':d?' (ум. '+d+')':'';};
const par=names(parentsOf(p.id)),sp=names(spousesOf(p.id)),ch=names(rels.filter(r=>r.kind==='parent'&&r.a===p.id).map(r=>r.b));
const sib=names(par.flatMap(a=>rels.filter(r=>r.kind==='parent'&&r.a===a.id).map(r=>r.b)).filter(i=>i!==p.id));
const key=[p.id,fullName(p),rels.filter(r=>r.kind==='spouse'&&(r.a===p.id||r.b===p.id)).map(r=>(r.status||'')+(r.start||'')+(r.end||'')).join(','),p.gender,p.birth,p.death,p.birthQ,p.birth2,p.birthJ,p.birth2J,p.deathQ,p.death2,p.deathJ,p.death2J,JSON.stringify(p.alt||[]),p.birthUnk,p.deathUnk,p.place,p.deathPlace,p.burial,p.notes,(p.photo||'').length,(p.gallery||[]).length,p.birthSrc,p.deathSrc,p.sources,JSON.stringify(p.events||[])+JSON.stringify(p.tasks||[])+(p.tags||[]).join()+JSON.stringify(p.custom||{})+(p.gallery||[]).map(g=>g.cap||'').join(),rels.filter(r=>r.kind==='spouse'&&(r.a===p.id||r.b===p.id)).map(r=>r.src||'').join(),...[par,sp,ch,sib].map(l=>l.map(x=>x.id+fullName(x)+lifeYrs(x)).join(','))].join('|');
el.style.display='block';if(el.dataset.key===key)return;el.dataset.key=key;el.innerHTML='';
const add=(tag,txt,cls)=>{const n=document.createElement(tag);n.textContent=txt;if(cls)n.className=cls;el.appendChild(n);return n;};
const x=add('button','✕','x');x.title='Закрыть панель';x.onclick=()=>{sel=null;draw();};
if(p.photo){const im=document.createElement('img');im.src=p.photo;im.title='Открыть фото';im.onclick=()=>window.openViewer&&openViewer(__viewItems(p),0);el.appendChild(im);}
add('h3',fullName(p));
const line=(k,v)=>{if(v){add('div',k,'k');add('div',v);}};
line('Пол',p.gender==='М'?'мужской':p.gender==='Ж'?'женский':'');
line('Родился(ась)',dBirth(p));line('Умер(ла)',dDeath(p));line('Другие имена',(p.alt||[]).map(a=>a.n+' ('+altLabel(a.t).toLowerCase()+')').join('; '));
const ag=ageOf(p);if(ag)line(p.death?'Прожито':'Возраст',ag.n+' '+yearsWord(ag.n)+(ag.approx?' (по годам)':''));
line('Место рождения',plShow(p.place));line('Место смерти',plShow(p.deathPlace));line('Место захоронения',plShow(p.burial));
const nt=p.notes||'';if(nt){add('div','Заметки','k');const nd=add('div','');nd.className='md'+(nt.length>300?' clamp':'');nd.innerHTML=__mdHtml(nt);if(nt.length>300){const tg=add('button','Показать полностью','more');tg.type='button';tg.onclick=()=>{const c=nd.classList.toggle('clamp');tg.textContent=c?'Показать полностью':'Свернуть';};const rd=add('button','Читать в окне','more');rd.type='button';rd.style.marginLeft='14px';rd.onclick=()=>window.openNoteReader&&openNoteReader(p.id);}}
for(const[t,l]of[['Родители',par],['Супруг(а)',sp],['Дети',ch],['Братья и сёстры',sib]]){if(!l.length)continue;add('div',t,'k');
const ul=document.createElement('ul');l.forEach(o=>{const li=document.createElement('li');li.textContent=fullName(o)+lifeYrs(o)+(t==='Супруг(а)'?spouseSuffix(spouseRel(p.id,o.id)):'');li.title='Перейти к этому человеку на схеме';li.onclick=()=>centerOn(o.id);ul.appendChild(li);});el.appendChild(ul);}
if(window.infoExtra)infoExtra(el,p,add);const b=add('button','Редактировать','ed');b.title='Открыть полную карточку для редактирования';b.onclick=()=>editPerson(p.id);if(window.infoFinish)infoFinish(el,p);}
$('#bSave').onclick=e=>saveBackup(e);
const THEMES={light:{m:'#dbe9fb',f:'#fbe0ea',n:'#eee',edge:'#444',sel:'#d33',line:'#555',sp:'#b03060',div:'#888',text:'#111',sub:'#444'},
dark:{m:'#27425e',f:'#5a2d44',n:'#3a4046',edge:'#8a9199',sel:'#ff6b6b',line:'#9aa3ab',sp:'#e0709a',div:'#8a8f94',text:'#f0f0f0',sub:'#bbb'}};
let T=THEMES.light;
function setTheme(name,redraw){T=THEMES[name];{const s=document.querySelector('#bTheme span:last-child');if(s)s.textContent='Тёмная тема: '+(name==='dark'?'вкл':'выкл');}document.body.classList.toggle('dark',name==='dark');localStorage.setItem('theme',name);if(redraw)draw();}
setTheme(localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),false);
$('#bTheme').onclick=()=>setTheme(document.body.classList.contains('dark')?'light':'dark',true);

async function preloadImages(){await Promise.all([...people.values()].filter(p=>p.photo).map(p=>{const k=p.id+':'+p.photo.length;if(imgs.has(k)&&imgs.get(k).complete&&!(window.__fullImg&&imgs.get(k).__thumb))return;
return new Promise(res=>{const im=new Image();im.onload=()=>{imgs.set(k,window.__fullImg?im:mkThumb(im));res();};im.onerror=res;im.src=p.photo;imgs.set(k,im);});}));}
async function renderAll(maxPx,only){
const ps=[...people.values()].filter(p=>p.x!=null&&(!only||only.has(p.id)));if(!ps.length){toast('Древо пустое');return null;}
await preloadImages();const M=40;
const minx=Math.min(...ps.map(p=>p.x))-M,miny=Math.min(...ps.map(p=>p.y))-M,w=Math.max(...ps.map(p=>p.x))+CW+M-minx,h=Math.max(...ps.map(p=>p.y))+CH+M-miny;
const k=Math.min(2,maxPx/Math.max(w,h));
const c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);
const sv={ctx,view:{...view},T,sel};ctx=c.getContext('2d');view={s:k,x:-minx*k,y:-miny*k};T=THEMES.light;sel=null;
try{draw({W:c.width,H:c.height,only});}finally{ctx=sv.ctx;view=sv.view;T=sv.T;sel=sv.sel;}
return c;}
async function printTree(){toast('Готовлю печать…',2000);const c=await renderAll(5000,await askOnly());if(!c)return;
const land=c.width>=c.height;const bw=land?281:194,bh=land?194:281;
let st=$('#pgStyle');if(!st){st=document.createElement('style');st.id='pgStyle';document.head.appendChild(st);}
st.textContent=`@page{size:A4 ${land?'landscape':'portrait'};margin:8mm}`;
const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));const url=URL.createObjectURL(blob);
const area=$('#printArea');area.innerHTML='';const im=new Image();im.style.width=bw+'mm';im.style.height=bh+'mm';
im.onload=()=>{window.print();};area.appendChild(im);window.onafterprint=()=>{area.innerHTML='';URL.revokeObjectURL(url);};im.src=url;}
async function makePdf(c){
const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));const jpg=new Uint8Array(await blob.arrayBuffer());
const land=c.width>=c.height,PW=land?842:595,PH=land?595:842,m=24;
const k=Math.min((PW-2*m)/c.width,(PH-2*m)/c.height),iw=c.width*k,ih=c.height*k,ix=(PW-iw)/2,iy=(PH-ih)/2;
const enc=new TextEncoder(),parts=[],offs=[];let len=0;
const push=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length;};
const f=n=>n.toFixed(2);
push('%PDF-1.4\n');
offs[1]=len;push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
offs[2]=len;push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
offs[3]=len;push(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`);
const cs=`q ${f(iw)} 0 0 ${f(ih)} ${f(ix)} ${f(iy)} cm /Im0 Do Q`;
offs[4]=len;push(`4 0 obj\n<< /Length ${cs.length} >>\nstream\n${cs}\nendstream\nendobj\n`);
offs[5]=len;push(`5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);push(jpg);push('\nendstream\nendobj\n');
const xr=len;let x='xref\n0 6\n0000000000 65535 f \n';for(let i=1;i<=5;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
push(x+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
return new Blob(parts,{type:'application/pdf'});}
async function savePdf(){toast('Создаю PDF…',2000);const c=await renderAll(5000,await askOnly());if(!c)return;const b=await makePdf(c);
const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`family-tree-${new Date().toISOString().slice(0,10)}.pdf`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('PDF сохранён (в папку загрузок браузера)');}
$('#bPrint').onclick=printTree;$('#bPdf').onclick=savePdf;

const ACT_TIPS={'Свернуть ветку':'Скрыть всех потомков выбранного (остаётся значок со счётчиком)','Развернуть ветку':'Показать скрытых потомков','Фокус…':'Показать только несколько поколений вокруг выбранного','Кровные':'Подсветить всех кровных родственников выбранного (без супругов и родни по браку)','В новое древо…':'Создать отдельное древо из выделенных карточек и связей между ними (в этом древе ничего не изменится)','Родство между ними…':'Задать или изменить связь между двумя выделенными карточками (родитель, ребёнок, супруги)','Кем приходится…':'Определить родство между выбранным и любым другим человеком','Предки':'Подсветить всех предков выбранного (остальные приглушатся)','Потомки':'Подсветить всех потомков выбранного (остальные приглушатся)','Снять подсветку':'Вернуть обычный вид','Сбросить выбор':'Снять выделение с группы карточек','Удалить выбранных':'Удалить все выделенные карточки','Редактировать':'Изменить данные, фото и связи (то же — двойной клик по карточке)','+ Родитель':'Создать нового человека и сделать его родителем выбранного','+ Ребёнок':'Создать ребёнка; второй родитель подставится, если есть супруг(а)','+ Супруг(а)':'Создать супруга или супругу выбранного человека','+ Брат/сестра':'Создать брата или сестру с теми же родителями','Связать с существующим':'Связать выбранного с уже имеющимся в древе человеком','Удалить':'Удалить карточку и все её связи'};
const tip=$('#tip');
function hideTip(){tip.style.display='none';}
cv.addEventListener('pointermove',e=>{if(drag){hideTip();return;}const p=hit(e.offsetX,e.offsetY);cv.style.cursor=p?'pointer':'grab';
if(!p){hideTip();return;}tip.innerHTML='';const b=document.createElement('b');b.textContent=fullName(p);tip.appendChild(b);
const add=t=>{if(!t)return;const d=document.createElement('div');d.textContent=t;tip.appendChild(d);};
add([p.birth?'род. '+fdp(p,'birth'):(p.birthUnk?'род. дата неизвестна':''),p.death?'ум. '+fdp(p,'death'):(p.deathUnk?'ум. дата неизвестна':'')].filter(Boolean).join(' — '));add(p.place);
const np=parentsOf(p.id).length,nc=rels.filter(r=>r.kind==='parent'&&r.a===p.id).length,ns=spousesOf(p.id).length;
add(`Родителей: ${np}, супругов: ${ns}, детей: ${nc}`);add('Клик — выбрать, двойной клик — редактировать');
tip.style.display='block';tip.style.left=Math.min(e.clientX+14,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=Math.min(e.clientY+16,innerHeight-tip.offsetHeight-8)+'px';});
cv.addEventListener('pointerleave',hideTip);cv.addEventListener('wheel',hideTip);
$('#bLines').onclick=()=>{curved=!curved;localStorage.setItem('lines',curved?'curve':'elbow');draw();toast(curved?'Линии: плавные изгибы':'Линии: прямые углы',1800);};
$('#bAdd').onclick=addRoot;$('#bLay').onclick=()=>autoLayout(false).then(fit);$('#bFit').onclick=fit;
$('#bExp').onclick=exportData;$('#bImp').onclick=()=>$('#fImp').click();$('#fImp').onchange=e=>{if(e.target.files[0])importData(e.target.files[0]);e.target.value='';};
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter')search();});
window.addEventListener('resize',resize);

window.addEventListener('load',async()=>{try{db=await openDB();}catch(e){askInfo('Браузер не даёт использовать локальную базу (IndexedDB). Откройте файл в обычном (не приватном) окне Chrome, Edge или Firefox.');return;}
if(navigator.storage&&navigator.storage.persist)try{await navigator.storage.persist();}catch(e){}
await loadAll();resize();
if([...people.values()].some(p=>p.x==null))await autoLayout(true);
fit();
if(window.afterInit)afterInit();});
