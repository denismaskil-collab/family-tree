/* ===== Импорт JSON / GEDCOM ===== */
async function importJsonText(text,label){let data;try{data=JSON.parse(text);if(!Array.isArray(data.people)||!Array.isArray(data.rels))throw 0;}catch(e){toast('Не удалось прочитать файл',4000);return;}
const withPh=data.people.filter(p=>p.photo).length;
if(!await askBox(`Заменить текущее древо данными ${label} (${data.people.length} чел., фото: ${withPh})?\nДействие можно отменить кнопкой ↶.`,{ok:'Заменить',danger:true}))return;
const snap=UNDO.snap();await tx('persons','readwrite',s=>s.clear());await tx('rels','readwrite',s=>s.clear());
for(const p of data.people)await tx('persons','readwrite',s=>s.put(p));for(const r of data.rels)await tx('rels','readwrite',s=>s.put(r));
if(Array.isArray(data.places))localStorage.setItem(plKey(),JSON.stringify(data.places));
if(Array.isArray(data.dupIgnore))localStorage.setItem(dupKey(),JSON.stringify([...new Set([...dupU(),...data.dupIgnore.filter(s=>typeof s==='string')])]));
await loadAll();UNDO.stack=[snap];UNDO.rd=[];updUndo();fit();wrote();toast('Загружено: '+data.people.length+' чел.',3000);}
importData=async function(file){const text=await file.text();if(/\.(ged|gedcom)$/i.test(file.name))return importGed(text);return importJsonText(text,'из файла');};

const MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
function toGed(s){const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(s||'');if(!m)return'';return[m[3]&&String(+m[3]),m[2]&&MON[+m[2]-1],String(+m[1])].filter(Boolean).join(' ');}
function fromGed(s){s=(s||'').toUpperCase().trim().replace(/^(ABT|ABOUT|BEF|BEFORE|AFT|AFTER|CAL|EST|FROM|TO|BET|BETWEEN|INT)\.?\s+/,'');
const m=/^(?:(\d{1,2})\s+)?(?:([A-Z]{3})[A-Z]*\.?\s+)?(\d{3,4})/.exec(s);if(!m)return'';const y=String(+m[3]).padStart(4,'0'),mi=m[2]?MON.indexOf(m[2]):-1;if(mi<0)return y;
const mo=String(mi+1).padStart(2,'0');if(!m[1])return`${y}-${mo}`;const d=+m[1];return d>=1&&d<=dimo(+y,mi+1)?`${y}-${mo}-${String(d).padStart(2,'0')}`:`${y}-${mo}`;}
function gedText(compat){const C=!!compat,L=[],chunk=s=>{const a=[];let t=Array.from(s);while(t.length>180){a.push(t.slice(0,180).join(''));t=t.slice(180);}a.push(t.join(''));return a;};
const GX=(p,k)=>toGedX(C?{...p,[k+'J']:'',[k+'2J']:''}:p,k);
const line=(lv,tag,val)=>{if(val==null||val==='')return;String(val).split(/\r?\n/).forEach((s,i)=>{(C?chunk(s):[s]).forEach((c,j)=>{if(i===0&&j===0)L.push(`${lv} ${tag} ${c}`);else if(j===0)L.push(`${lv+1} CONT ${c}`);else L.push(`${lv+1} CONC ${c}`);});});};
const now=new Date();L.push('0 HEAD','1 SOUR FamilyTreeWeb','2 NAME Family Tree Web','2 VERS '+APP_VERSION,'1 DATE '+toGed(now.toISOString().slice(0,10)),'1 SUBM @U1@','1 FILE family-tree.ged','1 GEDC','2 VERS 5.5.1','2 FORM LINEAGE-LINKED','1 CHAR UTF-8','0 @U1@ SUBM','1 NAME Автор древа');
const fams=new Map(),gf=ids=>{ids=ids.slice().sort((a,b)=>a-b);const k=ids.join('-');if(!fams.has(k))fams.set(k,{ids,ch:[],rel:null});return fams.get(k);};
for(const r of rels)if(r.kind==='spouse'&&people.has(r.a)&&people.has(r.b))gf([r.a,r.b]).rel=r;
for(const c of people.keys()){const ps=parentsOf(c).filter(i=>people.has(i));if(!ps.length)continue;let fam=null;
if(ps.length>=2){outer:for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const k=[ps[i],ps[j]].sort((a,b)=>a-b).join('-');if(fams.has(k)){fam=fams.get(k);break outer;}}if(!fam)fam=gf([ps[0],ps[1]]);}else fam=gf([ps[0]]);fam.ch.push(c);}
const famId=new Map();let fn=0;for(const k of fams.keys())famId.set(k,'@F'+(++fn)+'@');
const fams_of=new Map(),famc_of=new Map();for(const[k,f]of fams){for(const i of f.ids){if(!fams_of.has(i))fams_of.set(i,[]);fams_of.get(i).push(famId.get(k));}for(const c of f.ch){if(!famc_of.has(c))famc_of.set(c,[]);famc_of.get(c).push(famId.get(k));}}
for(const p of people.values()){L.push(`0 @I${p.id}@ INDI`);const given=[p.first,p.middle].filter(Boolean).join(' ');L.push(`1 NAME ${given?given+' ':''}/${p.last||''}/`);if(p.first)L.push('2 GIVN '+given);if(p.last)L.push('2 SURN '+p.last);
if(p.maiden){L.push(`1 NAME ${given?given+' ':''}/${p.maiden}/`,'2 TYPE maiden');}
const altN=[];for(const a of p.alt||[]){const tx=String(a.n||'').replace(/[\/\r\n]+/g,' ').trim();if(!tx)continue;if(C)altN.push(altLabel(a.t)+': '+tx);else L.push('1 NAME '+tx,'2 TYPE aka','2 NOTE '+altLabel(a.t));}
if(p.gender)L.push('1 SEX '+(p.gender==='М'?'M':'F'));
if(p.birth||p.place||p.birthSrc){L.push('1 BIRT');line(2,'DATE',GX(p,'birth'));line(2,'PLAC',p.place);line(3,'NOTE',plGedNote(p.place));line(2,'NOTE',p.birthSrc&&'Источник: '+p.birthSrc);}
if(p.death||p.deathUnk||p.deathPlace||p.deathSrc){L.push(p.death?'1 DEAT':'1 DEAT Y');line(2,'DATE',GX(p,'death'));line(2,'PLAC',p.deathPlace);line(3,'NOTE',plGedNote(p.deathPlace));line(2,'NOTE',p.deathSrc&&'Источник: '+p.deathSrc);}
if(p.burial){L.push('1 BURI');line(2,'PLAC',p.burial);line(3,'NOTE',plGedNote(p.burial));}
const note=[p.notes,p.sources&&'Источники: '+p.sources,C&&altN.length&&'Другие имена: '+altN.join('; ')].filter(Boolean).join('\n');line(1,'NOTE',note);
for(const f of fams_of.get(p.id)||[])L.push('1 FAMS '+f);for(const f of famc_of.get(p.id)||[])L.push('1 FAMC '+f);}
for(const[k,f]of fams){L.push('0 '+famId.get(k)+' FAM');let hu=null,wi=null;
if(f.ids.length===2){const[x,y]=f.ids.map(i=>people.get(i));if(x.gender==='Ж'&&y.gender!=='Ж'){wi=x.id;hu=y.id;}else if(y.gender==='Ж'&&x.gender!=='Ж'){wi=y.id;hu=x.id;}else if(y.gender==='М'&&x.gender!=='М'){hu=y.id;wi=x.id;}else{hu=x.id;wi=y.id;}}
else{const x=people.get(f.ids[0]);if(x.gender==='Ж')wi=x.id;else hu=x.id;}
if(hu)L.push('1 HUSB @I'+hu+'@');if(wi)L.push('1 WIFE @I'+wi+'@');for(const c of f.ch)L.push('1 CHIL @I'+c+'@');
const r=f.rel;if(r){const st=r.status||'married';if(st!=='partner'){L.push('1 MARR');line(2,'DATE',toGed(r.start));if(r.src)line(2,'NOTE','Источник: '+r.src);}
if(st==='divorced'){L.push('1 DIV');line(2,'DATE',toGed(r.end));}}}
L.push('0 TRLR');return{text:L.join('\r\n')+'\r\n',nFam:fams.size};}
function gedExport(compat){const g=gedText(!!compat),blob=new Blob([(compat?'':'\ufeff')+g.text],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`family-tree-${compat?'compat-':''}${new Date().toISOString().slice(0,10)}.ged`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
toast((compat?'Совместимый GEDCOM сохранён: ':'GEDCOM сохранён: ')+people.size+' чел., семей: '+g.nFam+'. Фото и документы в этот формат не входят.'+(compat?' Другие имена записаны в заметку, даты по старому стилю — в новом стиле.':''),6000);}
function parseGed(text){const recs=[],stack=[];for(const raw of text.replace(/^\ufeff/,'').split(/\r?\n/)){const m=raw.match(/^\s*(\d+)\s+(?:(@[^@]+@)\s+)?(\S+)(?:\s(.*))?$/);if(!m)continue;const lv=+m[1],n={tag:m[3].toUpperCase(),xref:m[2]||null,val:m[4]||'',kids:[]};
if(n.tag==='CONT'||n.tag==='CONC'){const par=stack[lv-1];if(par)par.val+=(n.tag==='CONT'?'\n':'')+n.val;continue;}
stack.length=lv;if(lv===0)recs.push(n);else if(stack[lv-1])stack[lv-1].kids.push(n);stack[lv]=n;}return recs;}
const gk=(n,t)=>n.kids.find(k=>k.tag===t),gks=(n,t)=>n.kids.filter(k=>k.tag===t),gv=(n,t)=>{const k=gk(n,t);return k?k.val.trim():'';};
async function importGed(text){const recs=parseGed(text),indi=recs.filter(r=>r.tag==='INDI'),fam=recs.filter(r=>r.tag==='FAM');
if(!indi.length){toast('В файле GEDCOM не найдено людей',4000);return;}
const replace=people.size?await askBox(`Файл GEDCOM: ${indi.length} чел., ${fam.length} семей.\n\nЗаменить текущее древо этими данными?\nЕсли нет — дальше можно добавить людей из файла к текущему древу.`,{ok:'Заменить древо',cancel:'Не заменять',danger:true}):true;
if(people.size&&!replace&&!await askBox('Добавить людей из файла к текущему древу (возможны дубликаты — потом их можно найти в «Поиск дубликатов»)?',{ok:'Добавить'}))return;
const snap=UNDO.snap();if(replace&&people.size){await tx('persons','readwrite',s=>s.clear());await tx('rels','readwrite',s=>s.clear());people=new Map();rels=[];}
const idOf=new Map();
for(const n of indi){const p=blank({});const names=gks(n,'NAME');
const parse=nm=>{const g=gv(nm,'GIVN'),s=gv(nm,'SURN');let given=g,last=s;if(!g&&!s){const m=nm.val.match(/^(.*?)\s*\/(.*?)\/\s*(.*)$/);if(m){given=(m[1]+' '+m[3]).trim();last=m[2].trim();}else given=nm.val.trim();}return{given,last,type:(gv(nm,'TYPE')||'').toLowerCase()};};
let main=null;const alts=[];for(const nm of names){const q=parse(nm);if(q.type==='maiden'||q.type==='birth'){p.maiden=p.maiden||q.last;}else if(q.type==='aka'&&(main||alts.length||names.length>1)){const tx=(q.given+' '+q.last).replace(/\s+/g,' ').trim();if(tx){const nt=(gv(nm,'NOTE')||'').trim(),tt=ALTT.find(x=>x[1]===nt);alts.push({t:tt?tt[0]:'spell',n:tx});}}else if(!main)main=q;}
if(!main&&names.length)main=parse(names[0]);
if(main){const parts=main.given.split(/\s+/).filter(Boolean);p.first=parts[0]||'';p.middle=parts.slice(1).join(' ');p.last=main.last||'';}
if(alts.length)p.alt=alts;
const sx=gv(n,'SEX');p.gender=sx==='M'?'М':sx==='F'?'Ж':'';
const b=gk(n,'BIRT');if(b){Object.assign(p,gedFields('birth',gv(b,'DATE')));p.place=gv(b,'PLAC');}const d=gk(n,'DEAT');if(d){Object.assign(p,gedFields('death',gv(d,'DATE')));p.deathPlace=gv(d,'PLAC');if(!p.death)p.deathUnk=true;}
const bu=gk(n,'BURI');if(bu)p.burial=gv(bu,'PLAC');p.notes=gks(n,'NOTE').map(x=>x.val).filter(Boolean).join('\n');
const saved=await savePerson(p);idOf.set(n.xref,saved.id);}
let nrel=0;for(const f of fam){const hu=idOf.get(gv(f,'HUSB')),wi=idOf.get(gv(f,'WIFE'));
if(hu&&wi){await addRel(hu,wi,'spouse');const r=spouseRel(hu,wi);const mar=gk(f,'MARR'),dv=gk(f,'DIV');if(mar)r.start=fromGed(gv(mar,'DATE'));if(dv){r.status='divorced';r.end=fromGed(gv(dv,'DATE'));}if(!mar&&!dv&&!f.kids.some(k=>k.tag==='MARR'))r.status='partner';await tx('rels','readwrite',s=>s.put(r));nrel++;}
for(const c of gks(f,'CHIL')){const ci=idOf.get(c.val.trim());if(!ci)continue;if(hu){await addRel(hu,ci,'parent');nrel++;}if(wi){await addRel(wi,ci,'parent');nrel++;}}}
await autoLayout(!replace);fit();UNDO.stack=[snap];UNDO.rd=[];updUndo();updateBadge();toast(`GEDCOM загружен: ${indi.length} чел., связей: ${nrel}`,4000);}
$('#bGedExp').onclick=()=>gedExport(false);
$('#bGedImp').onclick=()=>{let i=document.getElementById('fGed');if(!i){i=document.createElement('input');i.type='file';i.id='fGed';i.accept='.ged,.gedcom,.txt';i.hidden=true;document.body.appendChild(i);i.onchange=async e=>{if(e.target.files[0])await importGed(await e.target.files[0].text());e.target.value='';};}i.click();};

